<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    respond(405, ['success' => false, 'error' => 'Only GET requests are supported.']);
}

$resource = $_GET['resource'] ?? '';

try {
    $host = getenv('DB_HOST') ?: 'localhost';
    $port = getenv('DB_PORT') ?: '3306';
    $database = getenv('DB_NAME') ?: 'meraki_data_app';
    $username = getenv('DB_USER') ?: 'root';
    $password = getenv('DB_PASSWORD');
    $password = $password === false ? '' : $password;

    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );

    if ($resource === 'states') {
        $statement = $pdo->query(
            "SELECT DISTINCT TRIM(uni_state) AS state
             FROM data
             WHERE uni_state IS NOT NULL AND TRIM(uni_state) <> ''
             ORDER BY state"
        );
        respond(200, ['success' => true, 'data' => $statement->fetchAll(PDO::FETCH_COLUMN)]);
    }

    if ($resource === 'institutes') {
        $state = trim((string) ($_GET['state'] ?? ''));
        if ($state === '' || strlen($state) > 800) {
            respond(400, ['success' => false, 'error' => 'Choose a valid state.']);
        }

        $statement = $pdo->prepare(
            "SELECT uni_listing AS label, CAST(uni_id AS CHAR) AS value
             FROM data
             WHERE TRIM(uni_state) = :state AND uni_prog = 'MBBS'
             ORDER BY uni_listing"
        );
        $statement->execute(['state' => $state]);
        respond(200, ['success' => true, 'data' => $statement->fetchAll()]);
    }

    if ($resource === 'details') {
        $id = filter_var(
            $_GET['id'] ?? null,
            FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1]]
        );
        if ($id === false) {
            respond(400, ['success' => false, 'error' => 'Choose a valid institute.']);
        }

        $statement = $pdo->prepare(
            "SELECT uni_state AS state, uni_listing AS label, CAST(uni_id AS CHAR) AS value,
                    uni_prog AS program, uni_web AS website,
                    uni_affiliating AS affiliatingUniversity, uni_seats AS seatMatrix,
                    uni_fees AS fees, uni_contacts AS contactNumber
             FROM data
             WHERE uni_id = :id AND uni_prog = 'MBBS'
             LIMIT 1"
        );
        $statement->execute(['id' => $id]);
        $institute = $statement->fetch();
        if ($institute === false) {
            respond(404, ['success' => false, 'error' => 'Institute details were not found.']);
        }

        respond(200, ['success' => true, 'data' => $institute]);
    }

    respond(404, ['success' => false, 'error' => 'Unknown API resource.']);
} catch (PDOException $error) {
    error_log('Database API error: ' . $error->getMessage());
    respond(500, [
        'success' => false,
        'error' => 'Database request failed. Check that MySQL is running and the meraki_data_app database is imported.',
    ]);
}
