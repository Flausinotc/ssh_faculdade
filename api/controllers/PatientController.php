<?php

require_once __DIR__ . '/../models/Patient.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/Auth.php';

class PatientController {
    /**
     * POST /api/patients
     */
    public static function create() {
        $user = Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        if (!isset($data['name']) || !isset($data['cpf'])) {
            Response::badRequest('Nome e CPF são obrigatórios');
        }

        try {
            $patientModel = new Patient();
            $result = $patientModel->create(
                $user['userId'],
                $data['name'],
                $data['cpf'],
                $data['email'] ?? null,
                $data['phone'] ?? null,
                $data['dateOfBirth'] ?? null,
                $data['gender'] ?? null,
                $data['address'] ?? null,
                $data['medicalHistory'] ?? null,
                $data['allergies'] ?? null,
                $data['medications'] ?? null
            );

            Response::success($result, 'Paciente criado com sucesso', 201);
        } catch (Exception $e) {
            Response::badRequest($e->getMessage());
        }
    }

    /**
     * GET /api/patients
     */
    public static function list() {
        $user = Auth::requireAuth();

        try {
            $patientModel = new Patient();
            $patients = $patientModel->listByUserId($user['userId']);
            Response::success($patients, 'Pacientes listados com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * GET /api/patients/{id}
     */
    public static function getById($id) {
        Auth::requireAuth();

        try {
            $patientModel = new Patient();
            $patient = $patientModel->getById($id);

            if (!$patient) {
                Response::notFound('Paciente não encontrado');
            }

            Response::success($patient, 'Paciente obtido com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * PUT /api/patients/{id}
     */
    public static function update($id) {
        Auth::requireAuth();
        $data = json_decode(file_get_contents('php://input'), true);

        try {
            $patientModel = new Patient();
            $patientModel->update($id, $data);
            Response::success(null, 'Paciente atualizado com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }

    /**
     * DELETE /api/patients/{id}
     */
    public static function delete($id) {
        Auth::requireAuth();

        try {
            $patientModel = new Patient();
            $patientModel->delete($id);
            Response::success(null, 'Paciente deletado com sucesso');
        } catch (Exception $e) {
            Response::error($e->getMessage());
        }
    }
}
?>
