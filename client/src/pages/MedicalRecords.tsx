import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Plus, FileText } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function MedicalRecords() {
  const [, navigate] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    patientId: "",
    recordType: "consulta" as "consulta" | "exame" | "internacao",
    description: "",
    findings: "",
    diagnosis: "",
    treatment: "",
  });

  const patientsQuery = trpc.patients.list.useQuery();
  const recordsQuery = trpc.medicalRecords.listByPatient.useQuery(
    { patientId: selectedPatientId || 0 },
    { enabled: !!selectedPatientId }
  );

  const createMutation = trpc.medicalRecords.create.useMutation({
    onSuccess: () => {
      recordsQuery.refetch();
      setShowForm(false);
      setFormData({
        patientId: "",
        recordType: "consulta",
        description: "",
        findings: "",
        diagnosis: "",
        treatment: "",
      });
      toast.success("Prontuario criado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar prontuario: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId || !formData.description) {
      toast.error("Paciente e descricao sao obrigatorios!");
      return;
    }
    createMutation.mutate({
      patientId: parseInt(formData.patientId),
      recordType: formData.recordType,
      description: formData.description,
      findings: formData.findings || undefined,
      diagnosis: formData.diagnosis || undefined,
      treatment: formData.treatment || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Prontuarios Medicos</h1>
            <p className="text-gray-600 mt-2">Visualize e gerencie os prontuarios clinicos dos pacientes</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Novo Prontuario
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Criar Novo Prontuario</CardTitle>
              <CardDescription>Registre informacoes clinicas do paciente</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patientId">Paciente *</Label>
                    <select
                      id="patientId"
                      value={formData.patientId}
                      onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    >
                      <option value="">Selecione um paciente</option>
                      {patientsQuery.data?.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name} ({patient.cpf})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="recordType">Tipo de Registro *</Label>
                    <select
                      id="recordType"
                      value={formData.recordType}
                      onChange={(e) => setFormData({ ...formData, recordType: e.target.value as "consulta" | "exame" | "internacao" })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="consulta">Consulta</option>
                      <option value="exame">Exame</option>
                      <option value="internacao">Internacao</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Descricao *</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descricao do atendimento ou exame"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="findings">Achados</Label>
                  <textarea
                    id="findings"
                    value={formData.findings}
                    onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                    placeholder="Achados clinicos ou de exame"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="diagnosis">Diagnostico</Label>
                    <Input
                      id="diagnosis"
                      value={formData.diagnosis}
                      onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                      placeholder="Diagnostico"
                    />
                  </div>
                  <div>
                    <Label htmlFor="treatment">Tratamento</Label>
                    <Input
                      id="treatment"
                      value={formData.treatment}
                      onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                      placeholder="Plano de tratamento"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Salvando..." : "Salvar Prontuario"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Patient Selection */}
        {!selectedPatientId && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Selecione um Paciente</CardTitle>
              <CardDescription>Escolha um paciente para visualizar seus prontuarios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patientsQuery.data?.map((patient) => (
                  <Button
                    key={patient.id}
                    variant="outline"
                    className="justify-start h-auto p-4"
                    onClick={() => setSelectedPatientId(patient.id)}
                  >
                    <div className="text-left">
                      <p className="font-semibold">{patient.name}</p>
                      <p className="text-sm text-gray-600">CPF: {patient.cpf}</p>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Medical Records List */}
        {selectedPatientId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Prontuarios de {patientsQuery.data?.find(p => p.id === selectedPatientId)?.name}
              </CardTitle>
              <CardDescription>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedPatientId(null)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Voltar para lista de pacientes
                </Button>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recordsQuery.isLoading ? (
                <p className="text-center text-gray-600">Carregando prontuarios...</p>
              ) : recordsQuery.data && recordsQuery.data.length > 0 ? (
                <div className="space-y-4">
                  {recordsQuery.data.map((record) => (
                    <div key={record.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-lg">
                            {record.recordType === "consulta" && "Consulta"}
                            {record.recordType === "exame" && "Exame"}
                            {record.recordType === "internacao" && "Internacao"}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(record.createdAt).toLocaleDateString("pt-BR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="font-semibold text-gray-700">Descricao:</p>
                          <p className="text-gray-600">{record.description}</p>
                        </div>
                        
                        {record.findings && (
                          <div>
                            <p className="font-semibold text-gray-700">Achados:</p>
                            <p className="text-gray-600">{record.findings}</p>
                          </div>
                        )}
                        
                        {record.diagnosis && (
                          <div>
                            <p className="font-semibold text-gray-700">Diagnostico:</p>
                            <p className="text-gray-600">{record.diagnosis}</p>
                          </div>
                        )}
                        
                        {record.treatment && (
                          <div>
                            <p className="font-semibold text-gray-700">Tratamento:</p>
                            <p className="text-gray-600">{record.treatment}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-600 py-8">Nenhum prontuario registrado para este paciente</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
