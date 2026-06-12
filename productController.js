const pool = require('../config/db');

exports.create = async (req, res) => {
  const { name, description, price } = req.body;
  const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || price === undefined) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
  }

  const store = await pool.query('SELECT id FROM stores WHERE user_id=$1', [req.userId]);
  if (!store.rows[0]) return res.status(400).json({ error: 'Crie sua loja primeiro' });

  const result = await pool.query(
    `INSERT INTO products (store_id, name, description, price, photo_url)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [store.rows[0].id, name, description, price, photo_url]
  );
  res.status(201).json(result.rows[0]);
};

exports.list = async (req, res) => {
  const store = await pool.query('SELECT id FROM stores WHERE user_id=$1', [req.userId]);
  if (!store.rows[0]) return res.json([]);

  const result = await pool.query(
    'SELECT * FROM products WHERE store_id=$1 ORDER BY created_at DESC',
    [store.rows[0].id]
  );
  res.json(result.rows);
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, active } = req.body;
  const photo_url = req.file ? `/uploads/${req.file.filename}` : req.body.photo_url || null;

  // Garante que o produto pertence à loja do usuário logado
  const owns = await pool.query(
    `SELECT p.id FROM products p
     JOIN stores s ON s.id = p.store_id
     WHERE p.id=$1 AND s.user_id=$2`,
    [id, req.userId]
  );
  if (!owns.rows[0]) return res.status(403).json({ error: 'Produto não encontrado' });

  const result = await pool.query(
    `UPDATE products SET name=$1, description=$2, price=$3, photo_url=$4, active=$5 WHERE id=$6 RETURNING *`,
    [name, description, price, photo_url, active === 'true' || active === true, id]
  );
  res.json(result.rows[0]);
};

exports.remove = async (req, res) => {
  const { id } = req.params;

  const owns = await pool.query(
    `SELECT p.id FROM products p
     JOIN stores s ON s.id = p.store_id
     WHERE p.id=$1 AND s.user_id=$2`,
    [id, req.userId]
  );
  if (!owns.rows[0]) return res.status(403).json({ error: 'Produto não encontrado' });

  await pool.query('DELETE FROM products WHERE id=$1', [id]);
  res.status(204).send();
};
