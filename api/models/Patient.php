<?php

require_once __DIR__ . '/../config/Database.php';

class Patient {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }

    /**
     * Criar novo paciente
     */
    public function create($userId, $name, $cpf, $email = null, $phone = null, $dateOfBirth = null, 
                          $gender = null, $address = null, $medicalHistory = null, $allergies = null, $medications = null) {
        // Verificar se CPF já existe
        $query = 'SELECT id FROM patients WHERE cpf = :cpf LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':cpf', $cpf);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            throw new Exception('CPF já cadastrado');
        }

        $query = 'INSERT INTO patients (userId, name, cpf, email, phone, dateOfBirth, gender, address, medicalHistory, allergies, medications, createdAt, updatedAt) 
                  VALUES (:userId, :name, :cpf, :email, :phone, :dateOfBirth, :gender, :address, :medicalHistory, :allergies, :medications, NOW(), NOW())';
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':userId', $userId);
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':cpf', $cpf);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':dateOfBirth', $dateOfBirth);
        $stmt->bindParam(':gender', $gender);
        $stmt->bindParam(':address', $address);
        $stmt->bindParam(':medicalHistory', $medicalHistory);
        $stmt->bindParam(':allergies', $allergies);
        $stmt->bindParam(':medications', $medications);
        $stmt->execute();

        return ['id' => $this->db->lastInsertId()];
    }

    /**
     * Listar pacientes do usuário
     */
    public function listByUserId($userId) {
        $query = 'SELECT * FROM patients WHERE userId = :userId ORDER BY createdAt DESC';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':userId', $userId);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Obter paciente por ID
     */
    public function getById($id) {
        $query = 'SELECT * FROM patients WHERE id = :id LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            return null;
        }

        return $stmt->fetch();
    }

    /**
     * Atualizar paciente
     */
    public function update($id, $data) {
        $allowedFields = ['name', 'email', 'phone', 'medicalHistory', 'allergies', 'medications'];
        $updates = [];
        $params = [':id' => $id];

        foreach ($data as $field => $value) {
            if (in_array($field, $allowedFields)) {
                $updates[] = "$field = :$field";
                $params[":$field"] = $value;
            }
        }

        if (empty($updates)) {
            return true;
        }

        $updates[] = 'updatedAt = NOW()';
        $query = 'UPDATE patients SET ' . implode(', ', $updates) . ' WHERE id = :id';
        
        $stmt = $this->db->prepare($query);
        $stmt->execute($params);

        return true;
    }

    /**
     * Deletar paciente
     */
    public function delete($id) {
        $query = 'DELETE FROM patients WHERE id = :id';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();

        return true;
    }
}
?>
