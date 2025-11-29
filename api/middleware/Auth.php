<?php

require_once __DIR__ . '/../utils/JWT.php';
require_once __DIR__ . '/../utils/Response.php';

class Auth {
    public static function getAuthenticatedUser() {
        // Tentar obter token do header Authorization
        $headers = getallheaders();
        $token = null;

        if (isset($headers['Authorization'])) {
            $parts = explode(' ', $headers['Authorization']);
            if (count($parts) === 2 && $parts[0] === 'Bearer') {
                $token = $parts[1];
            }
        }

        // Se não encontrou no header, tentar no cookie
        if (!$token && isset($_COOKIE['SGHSS_TOKEN'])) {
            $token = $_COOKIE['SGHSS_TOKEN'];
        }

        if (!$token) {
            return null;
        }

        $payload = JWT::decode($token);
        return $payload;
    }

    public static function requireAuth() {
        $user = self::getAuthenticatedUser();
        
        if (!$user) {
            Response::unauthorized('Token inválido ou expirado');
        }

        return $user;
    }

    public static function setAuthCookie($token) {
        setcookie(
            'SGHSS_TOKEN',
            $token,
            time() + (7 * 24 * 60 * 60), // 7 dias
            '/',
            '',
            true, // secure (apenas HTTPS)
            true  // httpOnly
        );
    }

    public static function clearAuthCookie() {
        setcookie('SGHSS_TOKEN', '', time() - 3600, '/');
    }
}
?>
