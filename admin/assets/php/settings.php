<?php
session_start();
header('Content-Type: application/json');
require '../../../admin/assets/php/db.php';

class LimitManager {
    private $conn;

    public function __construct($connection) {
        $this->conn = $connection;
    }

    // Simpan limit (global atau per user)
    public function setLimit($user_id, $limit, $admin_id) {
        try {
            // Validasi angka
            if (!is_numeric($limit) || $limit <= 0) {
                return ['success' => false, 'message' => 'Limit harus berupa angka lebih dari 0.'];
            }

            // Simpan global limit
            if ($user_id === null) {
                $stmt = $this->conn->prepare("
                    INSERT INTO request_limits (user_id, limit_value, created_by)
                    VALUES (NULL, ?, ?)
                ");
                $stmt->bind_param("ii", $limit, $admin_id);
            } else {
                // Simpan limit khusus user
                $stmt = $this->conn->prepare("
                    INSERT INTO request_limits (user_id, limit_value, created_by)
                    VALUES (?, ?, ?)
                ");
                $stmt->bind_param("iii", $user_id, $limit, $admin_id);
            }

            $stmt->execute();
            return ['success' => true, 'message' => 'Limit berhasil disimpan.'];
        } catch (Exception $e) {
            return ['success' => false, 'message' => 'Terjadi kesalahan: ' . $e->getMessage()];
        }
    }

    // Ambil semua data limit
    public function getLimits() {
        $result = $this->conn->query("
            SELECT 
                l.*, 
                u.username AS user_name,
                u.nipp AS user_nipp,
                u.unit AS user_unit,
                admin.username AS created_by_username
            FROM request_limits l
            LEFT JOIN acc u ON l.user_id = u.id
            LEFT JOIN acc admin ON l.created_by = admin.id
            ORDER BY l.id DESC
        ");

        $limits = [];
        while ($row = $result->fetch_assoc()) {
            $limits[] = $row;
        }
        return $limits;
    }

    // Ambil jumlah permintaan harian + limit per user
    public function getRequestCounts() {
        $today = date('Y-m-d');

        $query = "
            SELECT 
                a.id AS user_id,
                a.username,
                a.nipp,
                a.unit,
                COUNT(p.id) AS request_count,
                (
                    SELECT rl.limit_value 
                    FROM request_limits rl 
                    WHERE rl.user_id = a.id 
                    ORDER BY rl.id DESC LIMIT 1
                ) AS personal_limit,
                (
                    SELECT gl.limit_value 
                    FROM request_limits gl 
                    WHERE gl.user_id IS NULL 
                    ORDER BY gl.id DESC LIMIT 1
                ) AS global_limit
            FROM acc a
            LEFT JOIN pengajuan p ON a.id = p.user_id AND DATE(p.created_at) = '$today'
            WHERE a.role = 'pegawai'
            GROUP BY a.id
            ORDER BY a.username ASC
        ";

        $result = $this->conn->query($query);
        $data = [];

        while ($row = $result->fetch_assoc()) {
            // Tentukan limit yang digunakan
            $row['effective_limit'] = $row['personal_limit'] ?? $row['global_limit'];
            $data[] = $row;
        }

        return $data;
    }

    // Ambil limit global terbaru
    public function getGlobalLimit() {
        $result = $this->conn->query("
            SELECT limit_value FROM request_limits 
            WHERE user_id IS NULL 
            ORDER BY id DESC 
            LIMIT 1
        ");
        return $result->fetch_assoc();
    }
}

// Handle request dari AJAX / POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $limitManager = new LimitManager($conn);
    $action = $_POST['action'] ?? '';
    $admin_id = $_SESSION['user_id'] ?? ($_POST['admin_id'] ?? 0);

    switch ($action) {
        case 'set_limit':
            $user_id = $_POST['user_id'] === 'global' || $_POST['user_id'] === '' ? null : (int)$_POST['user_id'];
            $limit = (int)$_POST['limit'];
            echo json_encode($limitManager->setLimit($user_id, $limit, $admin_id));
            break;

        case 'get_limits':
            echo json_encode($limitManager->getLimits());
            break;

        case 'get_request_counts':
            echo json_encode($limitManager->getRequestCounts());
            break;

        case 'get_global_limit':
            echo json_encode($limitManager->getGlobalLimit());
            break;

        case 'get_daily_requests':
            $date = $_POST['date'] ?? date('Y-m-d');
            $stmt = $conn->prepare("
                SELECT 
                    a.id as user_id,
                    a.username,
                    a.nipp,
                    a.unit,
                    COUNT(p.id) as jumlah_pengajuan
                FROM acc a
                LEFT JOIN pengajuan p ON a.id = p.user_id AND DATE(p.created_at) = ?
                WHERE a.role = 'pegawai'
                GROUP BY a.id
                ORDER BY a.username ASC
            ");
            $stmt->bind_param("s", $date);
            $stmt->execute();
            $result = $stmt->get_result();

            $data = [];
            while ($row = $result->fetch_assoc()) {
                $data[] = $row;
            }

            $global_limit = $limitManager->getGlobalLimit();
            
            echo json_encode([
                'data' => $data,
                'global_limit' => $global_limit ? (int)$global_limit['limit_value'] : null
            ]);
            break;

        default:
            echo json_encode(['success' => false, 'message' => 'Aksi tidak dikenali.']);
    }
}
?>
