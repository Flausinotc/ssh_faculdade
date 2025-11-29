<?php

require_once __DIR__ . '/../models/Consultation.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class ConsultationController {
    /**
     * POST /api/consultations
     */
    public static function create() {
        $user = Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        if (!isset($data['patientId']) || !isset($data['consultationDate']) || !isset($data['consultationType'])) {
            Response::badRequest('PatientId, consultationDate e consultationType são obrigatórios');
        }

        try {
            $consultationModel = new Consultation();
            $result = $consultationModel->create(
                $data['patientId'],
                $user['userId'],
                $data['consultationDate'],
                $data['consultationType'],
                $data['notes'] ?? null,
                $data['prescription'] ?? null
            );

            Response::success($result, 'Consulta criada com sucesso', 201);
        } catch (Exception $e) {
            Response::badRequest($e->getMessage());
        }
    }

    /**
     * GET /api/consultations/patient/{patientId}
     */
    public static function listByPatient($patientId) {
        Auth::requireAuth();

        try {
            $consultationModel = new Consultation();
            $consultations = $consultationModel->listByPatientId($patientId);
            Response::success($consultations, 'Consultas listadas com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * GET /api/consultations/{id}
     */
    public static function getById($id) {
        Auth::requireAuth();

        try {
            $consultationModel = new Consultation();
            $consultation = $consultationModel->getById($id);

            if (!$consultation) {
                Response::notFound('Consulta não encontrada');
            }

            Response::success($consultation, 'Consulta obtida com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * PUT /api/consultations/{id}
     */
    public static function update($id) {
        Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        try {
            $consultationModel = new Consultation();
            $consultationModel->update($id, $data);
            Response::success(null, 'Consulta atualizada com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }
}
?>
