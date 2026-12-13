UPDATE usuario SET rol = 'CLIENTE' WHERE rol IS NULL OR rol = '';

INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'JU001', 'Juego de aventura', 'Juegos', 39990, 10, 'Juego de aventura.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'JU001');
INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'JU002', 'Juego de carreras', 'Juegos', 29990, 8, 'Juego de carreras.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'JU002');
INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'CO001', 'Consola portátil', 'Consolas', 249990, 4, 'Consola portátil.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'CO001');
INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'AC001', 'Control inalámbrico', 'Accesorios', 34990, 15, 'Control inalámbrico.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'AC001');
INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'AC002', 'Audífonos gamer', 'Accesorios', 44990, 6, 'Audífonos gamer.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'AC002');
INSERT INTO producto (codigo, nombre, categoria, precio, stock, descripcion)
SELECT 'AC003', 'Mouse gamer', 'Accesorios', 19990, 12, 'Mouse gamer.'
WHERE NOT EXISTS (SELECT 1 FROM producto WHERE codigo = 'AC003');

UPDATE producto SET imagen = '/img/JU001.jpg' WHERE codigo = 'JU001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/JU002.jpg' WHERE codigo = 'JU002' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/CO001.jpg' WHERE codigo = 'CO001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC001.jpg' WHERE codigo = 'AC001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC002.jpg' WHERE codigo = 'AC002' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC003.jpg' WHERE codigo = 'AC003' AND imagen IS NULL;
