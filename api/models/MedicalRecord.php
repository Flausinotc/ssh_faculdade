<?php

require_once __DIR__ . '/../config/Database.php';

class MedicalRecord {
    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }

    /**
     * Criar novo prontuário
     */
    public function create($patientId, $recordType, $description, $findings = null, $diagnosis = null, $treatment = null) {
        $query = 'INSERT INTO medicalRecords (patientId, recordType, description, findings, diagnosis, treatment, createdAt, updatedAt) 
                  VALUES (:patientId, :recordType, :description, :findings, :diagnosis, :treatment, NOW(), NOW())';
        
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':patientId', $patientId);
        $stmt->bindParam(':recordType', $recordType);
        $stmt->bindParam(':description', $description);
        $stmt->bindParam(':findings', $findings);
        $stmt->bindParam(':diagnosis', $diagnosis);
        $stmt->bindParam(':treatment', $treatment);
        $stmt->execute();

        return ['id' => $this->db->lastInsertId()];
    }

    /**
     * Listar prontuários de um paciente
     */
    public function listByPatientId($patientId) {
        $query = 'SELECT * FROM medicalRecords WHERE patientId = :patientId ORDER BY createdAt DESC';
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':patientId', $patientId);
        $stmt->execute();

        return $stmt->fetchAll();
    }

    /**
     * Obter prontuário por ID
     */
    public function getById($id) {
        $query = 'SELECT * FROM medicalRecords WHERE id = :id LIMIT 1';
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
