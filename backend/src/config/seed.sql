-- MediCita Web — Datos de prueba (seed)
USE medicita_db;

-- Especialidades
INSERT IGNORE INTO especialidades (nombre, descripcion) VALUES
('Medicina General', 'Atención primaria y consulta general'),
('Cardiología', 'Enfermedades del corazón y sistema cardiovascular'),
('Dermatología', 'Enfermedades de la piel, cabello y uñas'),
('Pediatría', 'Atención médica para niños y adolescentes'),
('Ginecología', 'Salud reproductiva femenina'),
('Ortopedia', 'Lesiones y enfermedades del sistema musculoesquelético'),
('Neurología', 'Enfermedades del sistema nervioso');

-- Admin (password: Admin1234!)
INSERT IGNORE INTO usuarios (nombre, email, password_hash, rol) VALUES
('Administrador Sistema', 'admin@medicita.com',
 '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGmiMLmjApe/oUGBTkrMbJCd5CG', 'admin');

-- Médico de prueba (password: Medico1234!)
INSERT IGNORE INTO usuarios (nombre, email, password_hash, rol) VALUES
('Dr. Carlos García López', 'doctor@medicita.com',
 '$2b$12$92IXUNpkjO8QDrbsMKmTTeP1LlVdZZH.Z5h0DX4jjJe5Mk3NZzJGu', 'medico');

-- Paciente de prueba (password: Paciente1234!)
INSERT IGNORE INTO usuarios (nombre, email, password_hash, rol) VALUES
('Juan Pérez Martínez', 'paciente@medicita.com',
 '$2b$12$92IXUNpkjO8QDrbsMKmTTeP1LlVdZZH.Z5h0DX4jjJe5Mk3NZzJGu', 'paciente');

-- Perfil médico
INSERT IGNORE INTO medicos (usuario_id, especialidad_id, cedula, duracion_cita, telefono)
SELECT u.id, 1, 'MXCED001234', 30, '4491234567'
FROM usuarios u WHERE u.email = 'doctor@medicita.com';

-- Horarios del médico (Lun-Vie 09:00-14:00)
INSERT IGNORE INTO horarios (medico_id, dia_semana, hora_inicio, hora_fin)
SELECT m.id, d.dia, '09:00', '14:00'
FROM medicos m
JOIN usuarios u ON m.usuario_id = u.id
JOIN (SELECT 1 dia UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) d
WHERE u.email = 'doctor@medicita.com';

-- Perfil paciente
INSERT IGNORE INTO pacientes (usuario_id, fecha_nacimiento, telefono, grupo_sanguineo)
SELECT u.id, '1990-05-15', '4499876543', 'O+'
FROM usuarios u WHERE u.email = 'paciente@medicita.com';