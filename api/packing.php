<?php
header('Content-Type: application/json');
require_once '../db/db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM packing WHERE trip_id = ? ORDER BY id DESC");
    $stmt->execute([$_GET['trip_id']]);
    echo json_encode($stmt->fetchAll());
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['item_name'])) die(json_encode(['error' => 'Введите название']));
    $stmt = $pdo->prepare("INSERT INTO packing (trip_id, item_name) VALUES (?, ?)");
    $stmt->execute([$data['trip_id'], $data['item_name']]);
    echo json_encode(['success' => true]);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("UPDATE packing SET is_packed = ? WHERE id = ?");
    $stmt->execute([$data['is_packed'], $data['id']]);
    echo json_encode(['success' => true]);
} elseif ($method === 'DELETE') {
    $stmt = $pdo->prepare("DELETE FROM packing WHERE id = ?");
    $stmt->execute([$_GET['id']]);
    echo json_encode(['success' => true]);
}
?>