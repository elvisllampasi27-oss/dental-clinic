-- ============================================================
-- MIGRACIÓN: Agregar columna `duracion` a la tabla `citas`
-- Ejecutar UNA sola vez en tu base de datos
-- ============================================================

ALTER TABLE citas
  ADD COLUMN duracion TINYINT UNSIGNED NOT NULL DEFAULT 1
  COMMENT 'Duración de la cita en horas (1, 2, 3 o 4)';

-- Verificar que se aplicó correctamente
SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT, COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'citas' AND COLUMN_NAME = 'duracion';
