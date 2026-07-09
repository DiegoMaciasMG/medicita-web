const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-slate-200 text-slate-700",
};

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

export default function AppointmentCard({ appointment, onCancel }) {
  return (
    <div className="bg-white rounded-xl shadow p-5 border border-slate-100 flex justify-between items-center">
      <div>
        <p className="font-semibold text-primary">
          {appointment.doctor?.name} — {appointment.doctor?.specialty}
        </p>
        <p className="text-sm text-slate-500">
          {appointment.date} · {appointment.time}
        </p>
        {appointment.reason && (
          <p className="text-xs text-slate-400 mt-1">Motivo: {appointment.reason}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-2">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusStyles[appointment.status]}`}>
          {statusLabels[appointment.status]}
        </span>
        {onCancel && appointment.status !== "cancelled" && appointment.status !== "completed" && (
          <button
            onClick={() => onCancel(appointment.id)}
            className="text-xs text-red-600 hover:underline"
          >
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}
