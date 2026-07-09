import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import DoctorCard from "../components/DoctorCard";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient
      .get("/doctors")
      .then(({ data }) => setDoctors(data))
      .finally(() => setLoading(false));
  }, []);

  function handleSelect(doctor) {
    navigate("/book", { state: { doctor } });
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">Médicos disponibles</h1>
      {loading && <p>Cargando médicos...</p>}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {doctors.map((doc) => (
          <DoctorCard key={doc.id} doctor={doc} onSelect={handleSelect} />
        ))}
      </div>
      {!loading && doctors.length === 0 && (
        <p className="text-slate-500">
          Aún no hay médicos registrados. Ejecuta <code>npm run seed</code> en el backend para datos de
          demostración.
        </p>
      )}
    </div>
  );
}
