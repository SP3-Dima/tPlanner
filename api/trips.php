<?php
header('Content-Type: application/json');
require_once '../db/db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT * FROM trips WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode($stmt->fetch());
    } else {
        $filter = $_GET['filter'] ?? 'all';
        $search = $_GET['search'] ?? '';
        $sql = "SELECT * FROM trips WHERE title LIKE :search";
        if ($filter === 'upcoming') $sql .= " AND end_date >= CURDATE()";
        if ($filter === 'past') $sql .= " AND end_date < CURDATE()";
        $sql .= " ORDER BY start_date ASC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['search' => "%$search%"]);
        echo json_encode($stmt->fetchAll());
    }
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['title']) || empty($data['destination']) || empty($data['start_date']) || empty($data['end_date'])) {
        http_response_code(400); die(json_encode(['error' => 'Заполните все поля']));
    }
    if ($data['end_date'] < $data['start_date']) {
        http_response_code(400); die(json_encode(['error' => 'Дата окончания раньше начала']));
    }

    $stmt = $pdo->prepare("INSERT INTO trips (title, destination, start_date, end_date, budget) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$data['title'], $data['destination'], $data['start_date'], $data['end_date'], $data['budget'] ?? 0]);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['title']) || empty($data['destination']) || empty($data['start_date']) || empty($data['end_date'])) {
        http_response_code(400); die(json_encode(['error' => 'Заполните все поля']));
    }
    if ($data['end_date'] < $data['start_date']) {
        http_response_code(400); die(json_encode(['error' => 'Дата окончания раньше начала']));
    }

    $stmt = $pdo->prepare("UPDATE trips SET title=?, destination=?, start_date=?, end_date=?, budget=? WHERE id=?");
    $stmt->execute([$data['title'], $data['destination'], $data['start_date'], $data['end_date'], $data['budget'], $data['id']]);
    echo json_encode(['success' => true]);
} elseif ($method === 'DELETE') {
    $stmt = $pdo->prepare("DELETE FROM trips WHERE id = ?");
    $stmt->execute([$_GET['id']]);
    echo json_encode(['success' => true]);
}
?>