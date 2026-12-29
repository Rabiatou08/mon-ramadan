CREATE TABLE plat (
  id SERIAL PRIMARY KEY,
  nom TEXT NOT NULL,
  description TEXT
);

CREATE TABLE menu (
  id SERIAL PRIMARY KEY,
  jour_ramadan INT NOT NULL CHECK (jour_ramadan BETWEEN 1 AND 30),
  moment TEXT NOT NULL CHECK (moment IN ('iftar', 'sahur')),
  UNIQUE (jour_ramadan, moment)
);

CREATE TABLE menu_plat (
  menu_id INT REFERENCES menu(id) ON DELETE CASCADE,
  plat_id INT REFERENCES plat(id),
  ordre INT NOT NULL,
  PRIMARY KEY (menu_id, plat_id)
);

-- Exemple pour le jour 1
INSERT INTO plat (nom) VALUES
  ('Dattes et eau'), ('Bouillie de mil'), ('Attiéké poisson'), ('Riz sauce feuille');
INSERT INTO menu (jour_ramadan, moment) VALUES (1, 'iftar'), (1, 'sahur');
INSERT INTO menu_plat (menu_id, plat_id, ordre) VALUES (1, 1, 1), (1, 2, 2), (1, 3, 3), (2, 4, 1);
