<?php

require_once __DIR__ . '/../models/MedicalRecord.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class MedicalRecordController {
    /**
     * POST /api/medical-records
     */
    public static function create() {
        Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        if (!isset($data['patientId']) || !isset($data['recordType']) || !isset($data['description'])) {
            Response::badRequest('PatientId, recordType e description são obrigatórios');
        }

        try {
            $recordModel = new MedicalRecord();
            $result = $recordModel->create(
                $data['patientId'],
                $data['recordType'],
                $data['description'],
                $data['findings'] ?? null,
                $data['diagnosis'] ?? null,
                $data['treatment'] ?? null
            );

            Response::success($result, 'Prontuário criado com sucesso', 201);
        } catch (Exception $e) {
            Response::badRequest($e->getMessage());
        }
    }

    /**
     * GET /api/medical-records/patient/{patientId}
     */
    public static function listByPatient($patientId) {
        Auth::requireAuth();

        try {
            $recordModel = new MedicalRecord();
            $records = $recordModel->listByPatientId($patientId);
            Response::success($records, 'Prontuários listados com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * GET /api/medical-records/{id}
     */
    public static function getById($id) {
        Auth::requireAuth();

        try {
            $recordModel = new MedicalRecord();
            $record = $recordModel->getById($id);

            if (!$record) {
                Response::notFound('Prontuário não encontrado');
            }

            Response::success($record, 'Prontuário obtido com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }
}
?>
