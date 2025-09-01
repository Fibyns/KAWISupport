<?php
session_start();
session_unset();
session_destroy();

// Redirect ke halaman login (auth.html) dari root project
header("Location: /kawisataA/auth.html");
exit;
