export default function DoctorCard({ doctor, onSelect }) {
  return (
    <div className="bg-white rounded-xl shadow p-5 border border-slate-100 hover:shadow-md transition">
      <h3 className="text-lg font-semibold text-primary">{doctor.name}</h3>
      <p className="text-sm text-slate-500">{doctor.specialty || "Medicina General"}</p>
      <p className="text-xs text-slate-400 mt-1">{doctor.email}</p>
      {onSelect && (
        <button
          onClick={() => onSelect(doctor)}
          className="mt-4 w-full bg-accent text-white py-2 rounded-md text-sm font-medium hover:bg-primary transition"
        >
          Agendar cita
        </button>
      )}
    </div>
  );
}
