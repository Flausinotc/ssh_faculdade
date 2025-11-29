<?php

// Habilitar CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Se for uma requisição OPTIONS, retornar 200
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Carregar .env se existir
if (file_exists(__DIR__ . '/../.env')) {
    $env = parse_ini_file(__DIR__ . '/../.env');
    foreach ($env as $key => $value) {
        putenv("$key=$value");
    }
}

// Autoload dos controladores e modelos
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/PatientController.php';
require_once __DIR__ . '/controllers/ConsultationController.php';
require_once __DIR__ . '/controllers/MedicalRecordController.php';
require_once __DIR__ . '/utils/Response.php';

// Parse da URL
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$request_method = $_SERVER['REQUEST_METHOD'];

// Remove o prefixo /api se existir
$request_uri = str_replace('/api', '', $request_uri);
$parts = array_filter(explode('/', $request_uri));
$parts = array_values($parts); // Re-indexar array

// Roteamento
try {
    if (empty($parts)) {
        Response::success(['message' => 'SGHSS API v1.0'], 'Bem-vindo à API SGHSS');
    }

    // AUTENTICAÇÃO
    if ($parts[0] === 'auth') {
        if ($parts[1] === 'register' && $request_method === 'POST') {
            AuthController::register();
        } elseif ($parts[1] === 'login' && $request_method === 'POST') {
            AuthController::login();
        } elseif ($parts[1] === 'me' && $request_method === 'GET') {
            AuthController::me();
        } elseif ($parts[1] === 'logout' && $request_method === 'POST') {
            AuthController::logout();
        }
    }

    // PACIENTES
    elseif ($parts[0] === 'patients') {
        if (empty($parts[1]) && $request_method === 'POST') {
            PatientController::create();
        } elseif (empty($parts[1]) && $request_method === 'GET') {
            PatientController::list();
        } elseif (isset($parts[1]) && $request_method === 'GET') {
            PatientController::getById($parts[1]);
        } elseif (isset($parts[1]) && $request_method === 'PUT') {
            PatientController::update($parts[1]);
        } elseif (isset($parts[1]) && $request_method === 'DELETE') {
            PatientController::delete($parts[1]);
        }
    }

    // CONSULTAS
    elseif ($parts[0] === 'consultations') {
        if (empty($parts[1]) && $request_method === 'POST') {
            ConsultationController::create();
        } elseif ($parts[1] === 'patient' && isset($parts[2]) && $request_method === 'GET') {
            ConsultationController::listByPatient($parts[2]);
        } elseif (isset($parts[1]) && $request_method === 'GET') {
            ConsultationController::getById($parts[1]);
        } elseif (isset($parts[1]) && $request_method === 'PUT') {
            ConsultationController::update($parts[1]);
        }
    }

    // PRONTUÁRIOS
    elseif ($parts[0] === 'medical-records') {
        if (empty($parts[1]) && $request_method === 'POST') {
            MedicalRecordController::create();
        } elseif ($parts[1] === 'patient' && isset($parts[2]) && $request_method === 'GET') {
            MedicalRecordController::listByPatient($parts[2]);
        } elseif (isset($parts[1]) && $request_method === 'GET') {
            MedicalRecordController::getById($parts[1]);
        }
    }

    // Rota não encontrada
    else {
        Response::notFound('Endpoint não encontrado');
    }
} catch (Exception $e) {
    Response::error('Erro interno do servidor: ' . $e->getMessage(), 500);
}
?>
