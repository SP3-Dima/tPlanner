<?php
header('Content-Type: application/json');
require_once '../db/db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM activities WHERE trip_id = ? ORDER BY activity_date ASC, sort_order ASC, time ASC");
    $stmt->execute([$_GET['trip_id']]);
    echo json_encode($stmt->fetchAll());
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['title']) || empty($data['activity_date']) || empty($data['time'])) {
        http_response_code(400); die(json_encode(['error' => 'Заполните обязательные поля']));
    }
    $stmt = $pdo->prepare("INSERT INTO activities (trip_id, activity_date, time, title, address, cost, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$data['trip_id'], $data['activity_date'], $data['time'], $data['title'], $data['address'] ?? '', $data['cost'] ?? 0, time()]);
    echo json_encode(['success' => true]);
} elseif ($method === 'PUT' && isset($_GET['action']) && $_GET['action'] === 'reorder') {
    $data = json_decode(file_get_contents('php://input'), true);
    $pdo->beginTransaction();
    foreach ($data['orders'] as $order) {
        $stmt = $pdo->prepare("UPDATE activities SET sort_order = ? WHERE id = ?");
        $stmt->execute([$order['sort_order'], $order['id']]);
    }
    $pdo->commit();
    echo json_encode(['success' => true]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE activities SET activity_date=?, time=?, title=?, address=?, cost=? WHERE id=?");
    $stmt->execute([$data['activity_date'], $data['time'], $data['title'], $data['address'], $data['cost'], $data['id']]);
    echo json_encode(['success' => true]);
} elseif ($method === 'DELETE') {
    $stmt = $pdo->prepare("DELETE FROM activities WHERE id = ?");
    $stmt->execute([$_GET['id']]);
    echo json_encode(['success' => true]);
}
?>