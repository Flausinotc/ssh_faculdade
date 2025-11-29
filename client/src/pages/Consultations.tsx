import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Plus, Calendar } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Consultations() {
  const [, navigate] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: "",
    consultationDate: "",
    consultationType: "presencial" as "presencial" | "telemedicina",
    notes: "",
  });

  const patientsQuery = trpc.patients.list.useQuery();
  const consultationsQuery = trpc.consultations.listByPatient.useQuery(
    { patientId: parseInt(formData.patientId) || 0 },
    { enabled: !!formData.patientId }
  );

  const createMutation = trpc.consultations.create.useMutation({
    onSuccess: () => {
      consultationsQuery.refetch();
      setShowForm(false);
      setFormData({
        patientId: "",
        consultationDate: "",
        consultationType: "presencial",
        notes: "",
      });
      toast.success("Consulta agendada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao agendar consulta: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId || !formData.consultationDate) {
      toast.error("Paciente e data sao obrigatorios!");
      return;
    }
    createMutation.mutate({
      patientId: parseInt(formData.patientId),
      consultationDate: new Date(formData.consultationDate),
      consultationType: formData.consultationType,
      notes: formData.notes || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Agendamento de Consultas</h1>
            <p className="text-gray-600 mt-2">Agende e gerencie as consultas dos pacientes</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Consulta
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Agendar Nova Consulta</CardTitle>
              <CardDescription>Preencha os dados da consulta abaixo</CardDescription>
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
                    <Label htmlFor="consultationDate">Data e Hora *</Label>
                    <Input
                      id="consultationDate"
                      type="datetime-local"
                      value={formData.consultationDate}
                      onChange={(e) => setFormData({ ...formData, consultationDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="consultationType">Tipo de Consulta *</Label>
                    <select
                      id="consultationType"
                      value={formData.consultationType}
                      onChange={(e) => setFormData({ ...formData, consultationType: e.target.value as "presencial" | "telemedicina" })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="presencial">Presencial</option>
                      <option value="telemedicina">Telemedicina</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Observacoes</Label>
                  <textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Observacoes sobre a consulta"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                  />
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Agendando..." : "Agendar Consulta"}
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

        {/* Consultations List */}
        {formData.patientId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Consultas Agendadas
              </CardTitle>
              <CardDescription>
                {patientsQuery.data?.find(p => p.id === parseInt(formData.patientId))?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {consultationsQuery.isLoading ? (
                <p className="text-center text-gray-600">Carregando consultas...</p>
              ) : consultationsQuery.data && consultationsQuery.data.length > 0 ? (
                <div className="space-y-4">
                  {consultationsQuery.data.map((consultation) => (
                    <div key={consultation.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">
                            {new Date(consultation.consultationDate).toLocaleDateString("pt-BR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <p className="text-sm text-gray-600">
                            Tipo: {consultation.consultationType === "presencial" ? "Presencial" : "Telemedicina"}
                          </p>
                          <p className="text-sm text-gray-600">
                            Status: <span className="font-semibold">{consultation.status}</span>
                          </p>
                          {consultation.notes && (
                            <p className="text-sm text-gray-600 mt-2">{consultation.notes}</p>
                          )}
                        </div>
                        <Button variant="outline" size="sm">
                          Editar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-600 py-8">Nenhuma consulta agendada para este paciente</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
