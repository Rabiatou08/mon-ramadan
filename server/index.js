import express from 'express';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const app = express();

app.get('/menus/:jour', async (req, res) => {
  const jour = Number(req.params.jour);
  if (!Number.isInteger(jour) || jour < 1 || jour > 30) {
    return res.status(400).json({ erreur: 'Jour invalide' });
  }
  const { rows } = await pool.query(
    `SELECT m.moment, p.nom
       FROM menu m
       JOIN menu_plat mp ON mp.menu_id = m.id
       JOIN plat p ON p.id = mp.plat_id
      WHERE m.jour_ramadan = $1
      ORDER BY mp.ordre`,
    [jour]
  );
  const noms = (moment) => rows.filter((r) => r.moment === moment).map((r) => r.nom);
  res.json({ iftar: noms('iftar'), sahur: noms('sahur') });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Serveur prêt sur le port ${port}`));
