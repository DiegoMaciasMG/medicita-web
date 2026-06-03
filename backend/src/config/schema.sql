-- MediCita Web — Schema SQL
-- Ejecutar con: mysql -u root -p medicita_db < schema.sql

CREATE DATABASE IF NOT EXISTS medicita_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medicita_db;

-- ─── Especialidades ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS especialidades (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  activo     BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Usuarios ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(150) NOT NULL,
  email         VARCHAR(200) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol           ENUM('paciente','medico','admin') NOT NULL,
  foto_url      VARCHAR(500),
  activo        BOOLEAN DEFAULT TRUE,
  reset_token   VARCHAR(255),
  reset_expires DATETIME,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── Médicos ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS medicos (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id       INT NOT NULL UNIQUE,
  especialidad_id  INT NOT NULL,
  cedula           VARCHAR(20) NOT NULL UNIQUE,
  duracion_cita    INT NOT NULL DEFAULT 30 COMMENT 'Minutos',
  telefono         VARCHAR(20),
  descripcion      TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
);

-- ─── Horarios de médicos ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS horarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  medico_id   INT NOT NULL,
  dia_semana  TINYINT NOT NULL COMMENT '0=Dom,1=Lun,...,6=Sab',
  hora_inicio TIME NOT NULL,
  hora_fin    TIME NOT NULL,
  activo      BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (medico_id) REFERENCES medicos(id) ON DELETE CASCADE
);

-- ─── Bloqueos de horario ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bloqueos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  medico_id   INT NOT NULL,
  fecha_inicio DATETIME NOT NULL,
  fecha_fin    DATETIME NOT NULL,
  motivo      VARCHAR(200),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (medico_id) REFERENCES medicos(id) ON DELETE CASCADE
);

-- ─── Pacientes ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pacientes (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id       INT NOT NULL UNIQUE,
  fecha_nacimiento DATE,
  telefono         VARCHAR(20),
  grupo_sanguineo  ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-'),
  direccion        TEXT,
  alergias         TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- ─── Citas ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS citas (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id     INT NOT NULL,
  medico_id       INT NOT NULL,
  fecha_hora      DATETIME NOT NULL,
  estado          ENUM('confirmada','cancelada','atendida','reprogramada') DEFAULT 'confirmada',
  motivo_consulta TEXT,
  folio           VARCHAR(20) NOT NULL UNIQUE,
  cancelada_por   ENUM('paciente','medico','admin'),
  motivo_cancelacion TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES medicos(id)
);

-- ─── Notas clínicas ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notas_clinicas (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  cita_id      INT NOT NULL UNIQUE,
  diagnostico  TEXT NOT NULL,
  tratamiento  TEXT,
  observaciones TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cita_id) REFERENCES citas(id) ON DELETE CASCADE
);

-- ─── Índices de rendimiento ───────────────────────────────────────────────────
CREATE INDEX idx_citas_medico_fecha ON citas(medico_id, fecha_hora);
CREATE INDEX idx_citas_paciente ON citas(paciente_id);
CREATE INDEX idx_citas_estado ON citas(estado);
CREATE INDEX idx_bloqueos_medico ON bloqueos(medico_id);