@"
INSERT INTO planes (id, nombre, gramos_al_mes, precio_mensual) VALUES (1, 'Pequeño', 250, 11.9);
INSERT INTO planes (id, nombre, gramos_al_mes, precio_mensual) VALUES (2, 'Habitual', 500, 22);
INSERT INTO planes (id, nombre, gramos_al_mes, precio_mensual) VALUES (3, 'Familiar', 1000, 40);
"@ | Set-Content -Path drizzle\0001_planes_iniciales.sql -Encoding utf8