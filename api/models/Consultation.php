<?php

require_once __DIR__ . '/../config/Database.php';

class Consultation {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }

    /**
     * Criar nova consulta
     */
    public function create($patientId, $doctorId, $consultationDate, $consultationType, $notes = null, $prescription = null) {
        $query = 'INSERT INTO consultations (patientId, doctorId, consultationDate, consultationType, status, notes, prescription, createdAt, updatedAt) 
                  VALUES (:patientId, :doctorId, :consultationDate, :consultationType, :status, :notes, :prescription, NOW(), NOW())';
        
        $stmt = $this->db->prepare($query);
        $status = 'agendada';
        $stmt->bindParam(':patientId', $patientId);
        $stmt->bindParam(':doctorId', $doctorId);
        $stmt->bindParam(':consultationDate', $consultationDate);
        $stmt->bindParam(':consultationType', $consultationType);
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':notes', $notes);
        $stmt->bindParam(':prescription', $prescription);
        $stmt->execute();

        return ['id' => $this->db->lastInsertId()];
    }

    /**
     * Listar consultas de um paciente
     */
    public function listByPatientId($patientId) {
        $query = 'SELECT * FROM consultations WHERE patientId = :patientId ORDER BY consultationDate DESC';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':patientId', $patientId);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Obter consulta por ID
     */
    public function getById($id) {
        $query = 'SELECT * FROM consultations WHERE id = :id LIMIT 1';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            return null;
        }

        return $stmt->fetch();
    }

    /**
     * Atualizar consulta
     */
    public function update($id, $data) {
        $allowedFields = ['status', 'notes', 'prescription'];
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
        $query = 'UPDATE consultations SET ' . implode(', ', $updates) . ' WHERE id = :id';
        
        $stmt = $this->db->prepare($query);
        $stmt->execute($params);

        return true;
    }
}
?>
