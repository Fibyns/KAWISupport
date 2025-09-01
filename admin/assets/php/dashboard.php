<?php
session_start();
header('Content-Type: application/json');
require '../../../admin/assets/php/db.php';

// Handle different actions
if (isset($_GET['action'])) {
    try {
        $action = $_GET['action'];
        $response = [];
        
        switch ($action) {
            case 'status_counts':
                $response = getStatusCounts($conn);
                break;
                
            case 'monthly_trend':
                $response = getMonthlyTrend($conn);
                break;
                
            case 'unit_summary':
                $response = getUnitSummary($conn);
                break;
                
            case 'service_categories':
                $response = getServiceCategories($conn);
                break;
                
            case 'service_by_unit':
                $response = getServiceByUnit($conn);
                break;
                
            default:
                $response = ['error' => 'Invalid action'];
        }
        
        echo json_encode($response);
        
    } catch (Exception $e) {
        echo json_encode([
            'error' => $e->getMessage(),
            'trace' => $e->getTrace()
        ]);
    }
    exit;
}

// Function to get status counts
function getStatusCounts($conn) {
    $query = "SELECT status, COUNT(*) as count FROM pengajuan GROUP BY status";
    $result = mysqli_query($conn, $query);
    
    $counts = [
        'pending' => 0,
        'in-progress' => 0,
        'complete' => 0,
        'cancel' => 0
    ];
    
    while ($row = mysqli_fetch_assoc($result)) {
        $status = strtolower($row['status']);
        $counts[$status] = (int)$row['count'];
    }
    
    return $counts;
}

// Function to get monthly trend
function getMonthlyTrend($conn) {
    $query = "SELECT 
                DATE_FORMAT(created_at, '%b') as month,
                COUNT(*) as count
              FROM pengajuan
              WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
              GROUP BY DATE_FORMAT(created_at, '%Y-%m'), month
              ORDER BY MIN(created_at)";
    
    $result = mysqli_query($conn, $query);
    
    $months = [];
    $counts = [];
    
    while ($row = mysqli_fetch_assoc($result)) {
        $months[] = $row['month'];
        $counts[] = (int)$row['count'];
    }
    
    return [
        'labels' => $months,
        'data' => $counts
    ];
}

// Function to get unit summary
function getUnitSummary($conn) {
    // Get all units
    $unitsQuery = "SELECT nama_unit FROM units ORDER BY nama_unit";
    $unitsResult = mysqli_query($conn, $unitsQuery);
    
    $units = [];
    while ($row = mysqli_fetch_assoc($unitsResult)) {
        $units[] = $row['nama_unit'];
    }
    
    // Get counts for each unit
    $counts = [];
    foreach ($units as $unit) {
        $query = "SELECT COUNT(*) as count FROM pengajuan WHERE unit = ?";
        $stmt = mysqli_prepare($conn, $query);
        mysqli_stmt_bind_param($stmt, 's', $unit);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $row = mysqli_fetch_assoc($result);
        $counts[] = (int)$row['count'];
    }
    
    return [
        'labels' => $units,
        'data' => $counts
    ];
}

// Function to get service categories
function getServiceCategories($conn) {
    $query = "SELECT
                SUM(kategori_network IS NOT NULL AND kategori_network != '') as network,
                SUM(kategori_software IS NOT NULL AND kategori_software != '') as software,
                SUM(kategori_hardware IS NOT NULL AND kategori_hardware != '') as hardware,
                SUM(kategori_teknis IS NOT NULL AND kategori_teknis != '') as technical
              FROM pengajuan";
    
    $result = mysqli_query($conn, $query);
    $row = mysqli_fetch_assoc($result);
    
    return [
        'labels' => ['Network', 'Software', 'Hardware', 'Technical'],
        'data' => [
            (int)$row['network'],
            (int)$row['software'],
            (int)$row['hardware'],
            (int)$row['technical']
        ]
    ];
}

// Function to get service by unit
function getServiceByUnit($conn) {
    // Initialize default structure
    $result = [
        'units' => [],
        'services' => ['Network', 'Software', 'Hardware', 'Technical'],
        'data' => []
    ];
    
    // Get all units
    $unitsQuery = "SELECT nama_unit FROM units ORDER BY nama_unit";
    $unitsResult = mysqli_query($conn, $unitsQuery);
    
    if ($unitsResult) {
        while ($row = mysqli_fetch_assoc($unitsResult)) {
            $unit = $row['nama_unit'];
            $result['units'][] = $unit;
            $result['data'][$unit] = [
                'Network' => 0,
                'Software' => 0,
                'Hardware' => 0,
                'Technical' => 0
            ];
        }
    }
    
    // Get counts for each unit
    foreach ($result['units'] as $unit) {
        $query = "SELECT
                    SUM(kategori_network IS NOT NULL AND kategori_network != '') as network,
                    SUM(kategori_software IS NOT NULL AND kategori_software != '') as software,
                    SUM(kategori_hardware IS NOT NULL AND kategori_hardware != '') as hardware,
                    SUM(kategori_teknis IS NOT NULL AND kategori_teknis != '') as technical
                  FROM pengajuan
                  WHERE unit = ?";
        
        $stmt = mysqli_prepare($conn, $query);
        mysqli_stmt_bind_param($stmt, 's', $unit);
        mysqli_stmt_execute($stmt);
        $countResult = mysqli_stmt_get_result($stmt);
        
        if ($countResult && $row = mysqli_fetch_assoc($countResult)) {
            $result['data'][$unit] = [
                'Network' => (int)$row['network'],
                'Software' => (int)$row['software'],
                'Hardware' => (int)$row['hardware'],
                'Technical' => (int)$row['technical']
            ];
        }
    }
    
    return $result;
}

mysqli_close($conn);
?>