const pool = require('../config/db');

exports.createOrUpdateStore = async (req, res) => {
  const { name, slug, description, whatsapp_number, theme_color, logo_url } = req.body;
  const userId = req.userId;

  if (!name || !slug || !whatsapp_number) {
    return res.status(400).json({ error: 'Nome, slug e WhatsApp são obrigatórios' });
  }

  try {
    const existing = await pool.query('SELECT * FROM stores WHERE user_id=$1', [userId]);

    if (existing.rows.length > 0) {
      const result = await pool.query(
        `UPDATE stores SET name=$1, slug=$2, description=$3, whatsapp_number=$4, theme_color=$5, logo_url=COALESCE($6, logo_url)
         WHERE user_id=$7 RETURNING *`,
        [name, slug, description, whatsapp_number, theme_color, logo_url || null, userId]
      );
      return res.json(result.rows[0]);
    }

    const result = await pool.query(
      `INSERT INTO stores (user_id, name, slug, description, whatsapp_number, theme_color, logo_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [userId, name, slug, description, whatsapp_number, theme_color, logo_url || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Esse endereço de loja (slug) já está em uso' });
    }
    res.status(500).json({ error: 'Erro ao salvar loja' });
  }
};

exports.getMyStore = async (req, res) => {
  const result = await pool.query('SELECT * FROM stores WHERE user_id=$1', [req.userId]);
  res.json(result.rows[0] || null);
};
