UPDATE usuario SET rol = 'CLIENTE' WHERE rol IS NULL OR rol = '';

INSERT IGNORE INTO producto (codigo, nombre, categoria, precio, stock, descripcion) VALUES
('JU001', 'Juego de aventura',   'Juegos',     39990,  10, 'Juego de aventura.'),
('JU002', 'Juego de carreras',   'Juegos',     29990,  8,  'Juego de carreras.'),
('CO001', 'Consola portátil',    'Consolas',   249990, 4,  'Consola portátil.'),
('AC001', 'Control inalámbrico', 'Accesorios', 34990,  15, 'Control inalámbrico.'),
('AC002', 'Audífonos gamer',     'Accesorios', 44990,  6,  'Audífonos gamer.'),
('AC003', 'Mouse gamer',         'Accesorios', 19990,  12, 'Mouse gamer.');

UPDATE producto SET imagen = '/img/JU001.jpg' WHERE codigo = 'JU001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/JU002.jpg' WHERE codigo = 'JU002' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/CO001.jpg' WHERE codigo = 'CO001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC001.jpg' WHERE codigo = 'AC001' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC002.jpg' WHERE codigo = 'AC002' AND imagen IS NULL;
UPDATE producto SET imagen = '/img/AC003.jpg' WHERE codigo = 'AC003' AND imagen IS NULL;