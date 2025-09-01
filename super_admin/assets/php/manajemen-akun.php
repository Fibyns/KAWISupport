<?php
require '../../../admin/assets/php/db.php';
header('Content-Type: application/json');

// Enable CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Start session and verify Super Admin
session_start();

// Skip authentication check for OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Verify authentication
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized - Please login']);
    exit;
}

// Verify Super Admin role
if ($_SESSION['role'] !== 'super_admin') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Forbidden - super_admin access required']);
    exit;
}

$action = $_GET['action'] ?? null;

try {
    switch ($action) {
        case 'get_units':
            $stmt = $conn->query("SELECT id, nama_unit FROM units ORDER BY nama_unit ASC");
            $units = $stmt->fetch_all(MYSQLI_ASSOC);
            echo json_encode(['success' => true, 'units' => $units]);
            break;

        case 'create_account':
            $input = json_decode(file_get_contents('php://input'), true);

            // Validasi input kosong
            $required = ['username', 'nipp', 'unit', 'nohp', 'email', 'password', 'role', 'status_aktif'];
            foreach ($required as $field) {
                if (!isset($input[$field])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => "$field tidak boleh kosong"]);
                    exit;
                }
                
                // Trim string values except password
                if ($field !== 'password') {
                    $input[$field] = trim($input[$field]);
                    if ($input[$field] === '') {
                        http_response_code(400);
                        echo json_encode(['success' => false, 'error' => "$field tidak boleh kosong"]);
                        exit;
                    }
                }
            }

            // Validate NIPP is numeric
            if (!ctype_digit($input['nipp'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'NIPP harus berupa angka']);
                exit;
            }

            // Validasi format No HP (harus angka, minimal 10 digit, maksimal 15 digit)
            if (!ctype_digit($input['nohp']) || strlen($input['nohp']) < 10 || strlen($input['nohp']) > 15) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'No HP harus berupa angka (10-15 digit)']);
                exit;
            }

            // Validasi format email
            if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Format email tidak valid']);
                exit;
            }

            // Validasi password (minimal 8 karakter, kombinasi huruf, angka, dan karakter khusus)
            if (!preg_match('/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/', $input['password'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Password minimal 8 karakter, harus kombinasi huruf, angka, dan karakter khusus (@$!%*#?&)']);
                exit;
            }

            // Cek duplikat hanya untuk NIPP, nohp, dan email
            $stmt = $conn->prepare("SELECT id FROM acc WHERE nipp = ? OR nohp = ? OR email = ?");
            $stmt->bind_param("sss", $input['nipp'], $input['nohp'], $input['email']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                $duplicates = [];
                while ($row = $result->fetch_assoc()) {
                    if ($row['nipp'] === $input['nipp']) $duplicates[] = 'NIPP';
                    if ($row['nohp'] === $input['nohp']) $duplicates[] = 'Nomor HP';
                    if ($row['email'] === $input['email']) $duplicates[] = 'Email';
                }
                
                http_response_code(400);
                echo json_encode([
                    'success' => false, 
                    'error' => 'Data sudah terdaftar: ' . implode(', ', array_unique($duplicates))
                ]);
                exit;
            }

            // Hash password
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);

            // Simpan ke database
            $stmt = $conn->prepare("INSERT INTO acc (username, nipp, unit, nohp, email, password, role, status_aktif) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("ssssssss",
                $input['username'],
                $input['nipp'],
                $input['unit'],
                $input['nohp'],
                $input['email'],
                $hashedPassword,
                $input['role'],
                $input['status_aktif']
            );

            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Akun berhasil dibuat']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Gagal menyimpan data: ' . $conn->error]);
            }
            break;

        case 'get_account':
            if (!isset($_GET['id']) || empty($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'ID tidak ditemukan']);
                exit;
            }

            $id = (int) $_GET['id'];
            $stmt = $conn->prepare("SELECT id, username, nipp, unit, nohp, email, role, status_aktif FROM acc WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();

            $result = $stmt->get_result();
            if ($result->num_rows > 0) {
                $account = $result->fetch_assoc();
                echo json_encode(['success' => true, 'account' => $account]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Akun tidak ditemukan']);
            }
            break;


        case 'read':
            // Build query with filters
            $where = [];
            $params = [];
            $types = '';

            if (isset($_GET['search'])) {
                $where[] = "(username LIKE ? OR nipp LIKE ?)";
                $params[] = '%' . $_GET['search'] . '%';
                $params[] = '%' . $_GET['search'] . '%';
                $types .= 'ss';
            }

            if (isset($_GET['unit'])) {
                $where[] = "unit = ?";
                $params[] = $_GET['unit'];
                $types .= 's';
            }

            if (isset($_GET['role'])) {
                $where[] = "role = ?";
                $params[] = $_GET['role'];
                $types .= 's';
            }

            $whereClause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

            // Get accounts
            $query = "SELECT id, username, nipp, unit, nohp, email, role, status_aktif FROM acc $whereClause ORDER BY created_at ASC";
            $stmt = $conn->prepare($query);
            
            if ($params) {
                $stmt->bind_param($types, ...$params);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            $accounts = [];

            while ($row = $result->fetch_assoc()) {
                // Normalisasi role agar konsisten dengan frontend (lowercase dan underscore)
                $role = strtolower(trim($row['role']));
                $role = str_replace(' ', '_', $role);
                $row['role'] = $role;

                $accounts[] = $row;
            }


            echo json_encode(['success' => true, 'accounts' => $accounts]);
            break;
        
        case 'update':
            $input = json_decode(file_get_contents('php://input'), true);
            
            // Validate required fields
            $required = ['id', 'username', 'nipp', 'unit', 'nohp', 'email', 'role', 'status_aktif'];
            foreach ($required as $field) {
                if (empty($input[$field])) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => "$field tidak boleh kosong"]);
                    exit;
                }
            }

            // Validate formats
            if (!ctype_digit($input['nipp'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'NIPP harus berupa angka']);
                exit;
            }

            if (!ctype_digit($input['nohp']) || strlen($input['nohp']) < 10 || strlen($input['nohp']) > 15) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'No HP harus 10-15 digit angka']);
                exit;
            }

            if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Format email tidak valid']);
                exit;
            }

            // Validasi password (minimal 8 karakter, kombinasi huruf, angka, dan karakter khusus)
            if (!preg_match('/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/', $input['password'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Password minimal 8 karakter, harus kombinasi huruf, angka, dan karakter khusus (@$!%*#?&)']);
                exit;
            }

            // Check for duplicates (excluding current account)
            $stmt = $conn->prepare("SELECT id FROM acc WHERE (nipp = ? OR nohp = ? OR email = ?) AND id != ?");
            $stmt->bind_param("sssi", $input['nipp'], $input['nohp'], $input['email'], $input['id']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                $duplicates = [];
                while ($row = $result->fetch_assoc()) {
                    if ($row['nipp'] === $input['nipp']) $duplicates[] = 'NIPP';
                    if ($row['nohp'] === $input['nohp']) $duplicates[] = 'Nomor HP';
                    if ($row['email'] === $input['email']) $duplicates[] = 'Email';
                }
                
                http_response_code(400);
                echo json_encode([
                    'success' => false, 
                    'error' => 'Data sudah terdaftar: ' . implode(', ', array_unique($duplicates))
                ]);
                exit;
            }

            // Build update query
            $updateQuery = "UPDATE acc SET 
                username = ?, 
                nipp = ?, 
                unit = ?, 
                nohp = ?, 
                email = ?, 
                role = ?, 
                status_aktif = ?";
            
            $params = [
                $input['username'],
                $input['nipp'],
                $input['unit'],
                $input['nohp'],
                $input['email'],
                $input['role'],
                $input['status_aktif']
            ];
            $types = "sssssss";

            // Add password if provided
            if (!empty($input['password'])) {
                $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
                $updateQuery .= ", password = ?";
                $params[] = $hashedPassword;
                $types .= "s";
            }

            // Add WHERE clause
            $updateQuery .= " WHERE id = ?";
            $params[] = $input['id'];
            $types .= "i";

            // Execute update
            $stmt = $conn->prepare($updateQuery);
            $stmt->bind_param($types, ...$params);

            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Akun berhasil diperbarui']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Gagal memperbarui akun: ' . $conn->error]);
            }
            break;

        case 'delete':
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (empty($input['id'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'ID is required']);
                exit;
            }

            // Prevent self-deletion
            if ($input['id'] == $_SESSION['user_id']) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Cannot delete your own account']);
                exit;
            }

            $stmt = $conn->prepare("DELETE FROM acc WHERE id = ?");
            $stmt->bind_param("i", $input['id']);

            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Akun berhasil dihapus']);
            } else {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Gagal menghapus akun']);
            }
            break;
            

        default:
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Invalid action']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}
?>