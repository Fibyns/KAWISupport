<?php
require '../../../admin/assets/php/db.php';
header('Content-Type: application/json');

$action = $_GET['action'] ?? $_POST['action'] ?? null;

switch ($action) {
    case 'read':
        $query = "SELECT id, username, nipp, unit, nohp, email, status_aktif FROM acc WHERE role = 'pegawai' ORDER BY id DESC";
        $result = $conn->query($query);
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode($data);
        break;

    case 'create':
        $username = $_POST['username'] ?? '';
        $nipp = $_POST['nipp'] ?? '';
        $unit = $_POST['unit'] ?? '';
        $nohp = $_POST['nohp'] ?? '';
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $status_aktif = $_POST['status_aktif'] ?? 'Non-Aktif';

        if (!$username || !$nipp || !$unit || !$email || !$password) {
            echo json_encode(['success' => false, 'message' => 'Semua field harus diisi!']);
            exit;
        }

        // Cek NIPP
        $checkNIPP = $conn->prepare("SELECT id FROM acc WHERE nipp = ?");
        $checkNIPP->bind_param("s", $nipp);
        $checkNIPP->execute();
        $checkNIPP->store_result();
        if ($checkNIPP->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'NIPP sudah digunakan']);
            exit;
        }
        $checkNIPP->close();

        // Cek No HP
        $checkNoHP = $conn->prepare("SELECT id FROM acc WHERE nohp = ?");
        $checkNoHP->bind_param("s", $nohp);
        $checkNoHP->execute();
        $checkNoHP->store_result();
        if ($checkNoHP->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Nomor HP sudah digunakan']);
            exit;
        }
        $checkNoHP->close();

        // Cek Email
        $checkEmail = $conn->prepare("SELECT id FROM acc WHERE email = ?");
        $checkEmail->bind_param("s", $email);
        $checkEmail->execute();
        $checkEmail->store_result();
        if ($checkEmail->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Email sudah digunakan']);
            exit;
        }
        $checkEmail->close();

        // Insert
        $hashed = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $conn->prepare("INSERT INTO acc (username, nipp, unit, nohp, email, password, role, status_aktif) 
                                VALUES (?, ?, ?, ?, ?, ?, 'pegawai', ?)");
        $stmt->bind_param("sssssss", $username, $nipp, $unit, $nohp, $email, $hashed, $status_aktif);
        $success = $stmt->execute();

        echo json_encode([
            'success' => $success,
            'message' => $success ? 'Akun pegawai berhasil ditambahkan' : 'Gagal menambahkan akun'
        ]);
        exit;

    case 'get':
        $id = $_GET['id'] ?? null;
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID tidak ditemukan']);
            exit;
        }

        $stmt = $conn->prepare("SELECT id, username, nipp, unit, nohp, email, status_aktif FROM acc WHERE id = ? AND role = 'pegawai'");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $data = $result->fetch_assoc();

        echo json_encode($data);
        break;

    case 'update':
        $id       = $_POST['id'] ?? '';
        $username = $_POST['username'] ?? '';
        $nipp     = $_POST['nipp'] ?? '';
        $unit     = $_POST['unit'] ?? '';
        $nohp     = $_POST['nohp'] ?? '';
        $email    = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $status_aktif = $_POST['status_aktif'] ?? 'Non-Aktif';

        if (!$id || !$username || !$nipp || !$unit || !$email) {
            echo json_encode(['success' => false, 'message' => 'Data tidak lengkap']);
            exit;
        }

        if (!$password) {
            $stmt = $conn->prepare("UPDATE acc SET username = ?, nipp = ?, unit = ?, nohp = ?, email = ?, status_aktif = ? WHERE id = ? AND role = 'pegawai'");
            $stmt->bind_param("ssssssi", $username, $nipp, $unit, $nohp, $email, $status_aktif, $id);
        } else {
            // Validasi password
            if ($password && !preg_match('/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/', $password)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Password minimal 8 karakter, harus kombinasi huruf, angka, dan karakter khusus (@$!%*#?&)']);
                exit;
            }



            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("UPDATE acc SET username = ?, nipp = ?, unit = ?, nohp = ?, email = ?, password = ?, status_aktif = ? WHERE id = ? AND role = 'pegawai'");
            $stmt->bind_param("sssssssi", $username, $nipp, $unit, $nohp, $email, $hashed, $status_aktif, $id);
        }

        $success = $stmt->execute();

        echo json_encode([
            'success' => $success,
            'message' => $success ? 'Data pegawai berhasil diperbarui' : 'Gagal memperbarui data'
        ]);
        break;

    case 'delete':
        $id = $_POST['id'] ?? null;
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID tidak valid']);
            exit;
        }

        $stmt = $conn->prepare("DELETE FROM acc WHERE id = ? AND role = 'pegawai'");
        $stmt->bind_param("i", $id);
        $success = $stmt->execute();

        echo json_encode([
            'success' => $success,
            'message' => $success ? 'Akun berhasil dihapus' : 'Gagal menghapus akun'
        ]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Aksi tidak valid']);
}
?>
