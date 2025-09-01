<?php
session_start();
include("../admin/assets/php/db.php");

function redirectWithError($message, $field = null, $formType = 'login') {
    $params = [
        'form' => $formType,
        'error' => rawurlencode($message)
    ];
    if ($field) {
        $params['field'] = $field;
    }
    header("Location: ../auth.html?" . http_build_query($params));
    exit;
}

function redirectWithSuccess($message, $formType = 'login') {
    header("Location: ../auth.html?form=" . $formType . "&success=" . urlencode($message));
    exit;
}

if (isset($_POST['login'])) {
    $nipp = mysqli_real_escape_string($conn, $_POST['nipp']);
    $password = $_POST['password'];
    $remember = isset($_POST['checkbox']); // ini sesuai form

    if (!ctype_digit($nipp)) {
        redirectWithError('NIPP harus berupa angka saja');
    }

    if (strlen($password) < 6) {
        redirectWithError('Password minimal 6 karakter');
    }

    $query = "SELECT * FROM acc WHERE nipp='$nipp'";
    $result = mysqli_query($conn, $query);

    if (mysqli_num_rows($result) > 0) {
        $user = mysqli_fetch_assoc($result);

        // 🔒 Cek apakah akun aktif
        if (strtolower($user['status_aktif']) !== 'aktif') {
            redirectWithError('Akun Anda non-aktif. Silakan hubungi administrator.');
        }

        if (password_verify($password, $user['password'])) {
            session_unset();
            session_destroy();
            session_start();

            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['nipp'] = $user['nipp'];
            $_SESSION['role'] = $user['role'];

            // Remember Me
            if ($remember) {
                $token = bin2hex(random_bytes(32));
                $hashedToken = hash('sha256', $token);
                setcookie("remember_me", $token, time() + (86400 * 30), "/");

                $updateToken = "UPDATE acc SET remember_token='$hashedToken', token_expiry=DATE_ADD(NOW(), INTERVAL 30 DAY) WHERE nipp='$nipp'";
                mysqli_query($conn, $updateToken);
            }

            // Redirect sesuai role
            switch (strtolower($user['role'])) {
                case 'super_admin':
                    header("Location: ../super_admin/pages/manajemen_akun/manajemen-akun.html");
                    break;
                case 'admin':
                    header("Location: ../admin/admin.html");
                    break;
                case 'pegawai':
                    header("Location: ../user/user.html");
                    break;
                default:
                    redirectWithError('Role tidak dikenali.');
            }
            exit;
        } else {
            redirectWithError('Password salah!');
        }
    } else {
        redirectWithError('NIPP tidak ditemukan!');
    }

}
?>
