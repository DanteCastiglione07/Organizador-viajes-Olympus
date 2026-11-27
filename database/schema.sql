-- Estructura de la base "organizador_viajes" (MySQL / MariaDB de XAMPP).
-- Las reglas que ya puede cuidar la base (únicos, relaciones, largos) también están acá,
-- como última línea de defensa además de las validaciones del servidor.

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,          -- encriptada con bcrypt, nunca el texto original
  telefono VARCHAR(30) NULL,
  rol ENUM('cliente', 'asesor') NOT NULL,
  agencia VARCHAR(100) NULL,                      -- solo para asesores
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE solicitudes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente INT NOT NULL,
  destino VARCHAR(100) NOT NULL,
  fecha_salida DATE NOT NULL,
  fecha_regreso DATE NOT NULL,
  pasajeros INT NOT NULL,
  presupuesto DECIMAL(12, 2) NOT NULL,
  preferencias VARCHAR(2000) NOT NULL DEFAULT '',
  estado ENUM('nueva', 'en preparación', 'enviada', 'aceptada') NOT NULL DEFAULT 'nueva',
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_cliente) REFERENCES usuarios(id),
  INDEX idx_solicitudes_cliente (id_cliente, fecha_creacion),
  INDEX idx_solicitudes_estado (estado, fecha_creacion)
);

CREATE TABLE propuestas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_solicitud INT NOT NULL,
  id_asesor INT NOT NULL,
  version INT NOT NULL,                           -- 1, 2, 3... cada vez que el cliente pide cambios
  costo_vuelo DECIMAL(12, 2) NOT NULL DEFAULT 0,
  costo_alojamiento DECIMAL(12, 2) NOT NULL DEFAULT 0,
  costo_actividades DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL,                  -- lo calcula el servidor
  generada_con_ia BOOLEAN NOT NULL DEFAULT FALSE,
  estado ENUM('borrador', 'enviada', 'aceptada', 'cambios pedidos') NOT NULL DEFAULT 'borrador',
  comentario_cliente VARCHAR(1000) NULL,
  fecha_envio DATETIME NULL,                      -- hora de Argentina
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id) ON DELETE CASCADE,
  FOREIGN KEY (id_asesor) REFERENCES usuarios(id),
  UNIQUE KEY uq_propuesta_version (id_solicitud, version)
);

CREATE TABLE dias_itinerario (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_propuesta INT NOT NULL,
  numero_dia INT NOT NULL,
  fecha DATE NOT NULL,
  actividades VARCHAR(1000) NOT NULL,
  alojamiento VARCHAR(150) NULL,
  FOREIGN KEY (id_propuesta) REFERENCES propuestas(id) ON DELETE CASCADE,
  UNIQUE KEY uq_dia_por_propuesta (id_propuesta, numero_dia)
);
