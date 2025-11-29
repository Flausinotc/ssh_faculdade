<?php

require_once __DIR__ . '/../config/Database.php';

class User {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }

    /**
     * Registrar novo usuário
     */
    public function register($email, $password, $name = null) {
        // Verificar se email já existe
        $query = 'SELECT id FROM users WHERE email = :email LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            throw new Exception('Email já cadastrado');
        }

        // Criptografar senha
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        // Inserir novo usuário
        $query = 'INSERT INTO users (email, password, name, role, createdAt, updatedAt, lastSignedIn) 
                  VALUES (:email, :password, :name, :role, NOW(), NOW(), NOW())';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $hashedPassword);
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':role', $role = 'user');
        $stmt->execute();

        return [
            'id' => $this->db->lastInsertId(),
            'email' => $email,
            'name' => $name,
            'role' => 'user'
        ];
    }

    /**
     * Fazer login
     */
    public function login($email, $password) {
        $query = 'SELECT id, email, password, name, role FROM users WHERE email = :email LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            throw new Exception('Email ou senha incorretos');
        }

        $user = $stmt->fetch();

        // Verificar senha
        if (!password_verify($password, $user['password'])) {
            throw new Exception('Email ou senha incorretos');
        }

        // Atualizar lastSignedIn
        $updateQuery = 'UPDATE users SET lastSignedIn = NOW() WHERE id = :id';
        $updateStmt = $this->db->prepare($updateQuery);
        $updateStmt->bindParam(':id', $user['id']);
        $updateStmt->execute();

        return [
            'id' => $user['id'],
            'email' => $user['email'],
            'name' => $user['name'],
            'role' => $user['role']
        ];
    }

    /**
     * Obter usuário por ID
     */
    public function getById($id) {
        $query = 'SELECT id, email, name, role, createdAt, updatedAt, lastSignedIn FROM users WHERE id = :id LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            return null;
        }

        return $stmt->fetch();
    }
}
?>
