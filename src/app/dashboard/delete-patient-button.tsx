'use client';

import { deletePatient } from './actions';

export default function DeletePatientButton({ patientId, patientName }: { patientId: string; patientName: string }) {
  return (
    <form action={deletePatient} onSubmit={(event) => {
      if (!window.confirm(`Excluir definitivamente o paciente “${patientName}” e todos os atendimentos vinculados? Essa ação não pode ser desfeita.`)) {
        event.preventDefault();
      }
    }}>
      <input type="hidden" name="id" value={patientId} />
      <button className="delete-patient-btn" type="submit" aria-label={`Excluir paciente ${patientName}`}>Excluir</button>
    </form>
  );
}
