<?php

class Database {
    private $host;
    private $db_name;
    private $user;
    private $password;
    private $conn;

    public function __construct() {
        // Ler a DATABASE_URL do arquivo .env ou variáveis de ambiente
        $database_url = getenv('DATABASE_URL');
        
        if ($database_url) {
            // Parse da URL: mysql://user:password@host:port/database
            $parsed = parse_url($database_url);
            $this->host = $parsed['host'] ?? 'localhost';
            $this->user = $parsed['user'] ?? 'root';
            $this->password = $parsed['pass'] ?? '';
            $this->db_name = ltrim($parsed['path'] ?? '', '/');
            $port = $parsed['port'] ?? 3306;
        } else {
            // Valores padrão (fallback)
            $this->host = 'localhost';
            $this->db_name = 'sghss_hospital';
            $this->user = 'root';
            $this->password = '';
        }
    }

    public function connect() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                'mysql:host=' . $this->host . ';dbname=' . $this->db_name,
                $this->user,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            die('Erro de conexão: ' . $e->getMessage());
        }

        return $this->conn;
    }

    public function getConnection() {
        return $this->conn;
    }
}
?>
