import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import AppointmentCard from "../components/AppointmentCard";

describe("AppointmentCard", () => {
  const appointment = {
    id: 1,
    date: "2026-08-01",
    time: "09:00",
    status: "pending",
    reason: "Consulta general",
    doctor: { name: "Dra. Ana López", specialty: "Medicina General" },
  };

  test("muestra la información de la cita", () => {
    render(<AppointmentCard appointment={appointment} />);
    expect(screen.getByText(/Dra. Ana López/)).toBeInTheDocument();
    expect(screen.getByText(/2026-08-01/)).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
  });

  test("llama a onCancel al hacer clic en Cancelar", () => {
    const onCancel = vi.fn();
    render(<AppointmentCard appointment={appointment} onCancel={onCancel} />);
    fireEvent.click(screen.getByText("Cancelar"));
    expect(onCancel).toHaveBeenCalledWith(1);
  });
});
