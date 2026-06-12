const pool = require('../config/db');

exports.getStoreBySlug = async (req, res) => {
  const { slug } = req.params;

  const storeResult = await pool.query('SELECT * FROM stores WHERE slug=$1', [slug]);
  const store = storeResult.rows[0];
  if (!store) return res.status(404).json({ error: 'Loja não encontrada' });

  const products = await pool.query(
    'SELECT * FROM products WHERE store_id=$1 AND active=true ORDER BY created_at DESC',
    [store.id]
  );

  res.json({ store, products: products.rows });
};
