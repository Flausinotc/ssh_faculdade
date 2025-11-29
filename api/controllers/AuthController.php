<?php

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/JWT.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class AuthController {
    /**
     * POST /api/auth/register
     */
    public static function register() {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            Response::badRequest('Email e senha são obrigatórios');
        }

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::badRequest('Email inválido');
        }

        if (strlen($data['password']) < 6) {
            Response::badRequest('Senha deve ter pelo menos 6 caracteres');
        }

        try {
            $userModel = new User();
            $user = $userModel->register($data['email'], $data['password'], $data['name'] ?? null);

            // Criar token JWT
            $token = JWT::encode([
                'userId' => $user['id'],
                'email' => $user['email']
            ]);

            // Definir cookie
            Auth::setAuthCookie($token);

            Response::success([
                'user' => $user,
                'token' => $token
            ], 'Registro realizado com sucesso', 201);
        } catch (Exception $e) {
            Response::badRequest($e->getMessage());
        }
    }

    /**
     * POST /api/auth/login
     */
    public static function login() {
        $data = json_decode(file_get_contents('php://input'), true);

        if (!isset($data['email']) || !isset($data['password'])) {
            Response::badRequest('Email e senha são obrigatórios');
        }

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::badRequest('Email inválido');
        }

        try {
            $userModel = new User();
            $user = $userModel->login($data['email'], $data['password']);

            // Criar token JWT
            $token = JWT::encode([
                'userId' => $user['id'],
                'email' => $user['email']
            ]);

            // Definir cookie
            Auth::setAuthCookie($token);

            Response::success([
                'user' => $user,
                'token' => $token
            ], 'Login realizado com sucesso');
        } catch (Exception $e) {
            Response::unauthorized($e->getMessage());
        }
    }

    /**
     * GET /api/auth/me
     */
    public static function me() {
        $authUser = Auth::getAuthenticatedUser();

        if (!$authUser) {
            Response::unauthorized('Não autenticado');
        }

        try {
            $userModel = new User();
            $user = $userModel->getById($authUser['userId']);

            if (!$user) {
                Response::notFound('Usuário não encontrado');
            }

            Response::success($user, 'Usuário autenticado');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * POST /api/auth/logout
     */
    public static function logout() {
        Auth::clearAuthCookie();
        Response::success(null, 'Logout realizado com sucesso');
    }
}
?>
