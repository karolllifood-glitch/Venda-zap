import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { API_URL } from '../services/api';

export default function Dashboard() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const storeRes = await api.get('/store');
      setStore(storeRes.data);

      if (storeRes.data) {
        const productsRes = await api.get('/products');
        setProducts(productsRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const toggleActive = async (product) => {
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description || '');
    formData.append('price', product.price);
    formData.append('photo_url', product.photo_url || '');
    formData.append('active', !product.active);

    await api.put(`/products/${product.id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    loadData();
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir este produto?')) return;
    await api.delete(`/products/${id}`);
    loadData();
  };

  if (loading) {
    return <p className="text-center mt-10 text-gray-500">Carregando...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-green-600">VendeZap</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:inline">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-600 font-medium"
            >
              Sair
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {!store ? (
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center">
            <h2 className="text-lg font-semibold mb-2">Você ainda não tem uma loja</h2>
            <p className="text-gray-500 text-sm mb-4">Crie sua loja para começar a vender pelo WhatsApp.</p>
            <Link
              to="/store"
              className="inline-block bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-lg transition"
            >
              Criar minha loja
            </Link>
          </div>
        ) : (
          <>
            {/* Store info card */}
            <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                {store.logo_url ? (
                  <img src={`${API_URL}${store.logo_url}`} alt={store.name} className="w-14 h-14 rounded-full object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xl">
                    {store.name.charAt(0)}
                  </div>
                )}
                <div>
                  <h2 className="font-bold text-lg">{store.name}</h2>
                  <a
                    href={`/loja/${store.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-green-600 hover:underline break-all"
                  >
                    vendezap.com/loja/{store.slug}
                  </a>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  to="/store"
                  className="text-sm border border-gray-300 hover:border-gray-400 rounded-lg px-4 py-2 font-medium text-center transition"
                >
                  Editar loja
                </Link>
                <Link
                  to="/products/new"
                  className="text-sm bg-green-500 hover:bg-green-600 text-white rounded-lg px-4 py-2 font-medium text-center transition"
                >
                  + Produto
                </Link>
              </div>
            </div>

            {/* Products list */}
            <h3 className="font-semibold text-gray-700 mb-3">Meus produtos ({products.length})</h3>

            {products.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm p-6 text-center text-gray-500">
                Nenhum produto cadastrado ainda.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((p) => (
                  <div key={p.id} className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col">
                    <div className="h-36 bg-gray-100 flex items-center justify-center">
                      {p.photo_url ? (
                        <img
                          src={`${API_URL}${p.photo_url}`}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-400 text-sm">Sem foto</span>
                      )}
                    </div>
                    <div className="p-3 flex-1 flex flex-col">
                      <h4 className="font-semibold truncate">{p.name}</h4>
                      <p className="text-green-600 font-bold mt-1">R$ {Number(p.price).toFixed(2)}</p>

                      <div className="flex items-center gap-2 mt-3 mt-auto">
                        <Link
                          to={`/products/${p.id}`}
                          className="flex-1 text-center text-sm border border-gray-300 hover:border-gray-400 rounded-lg px-2 py-1.5 font-medium transition"
                        >
                          Editar
                        </Link>
                        <button
                          onClick={() => toggleActive(p)}
                          className={`flex-1 text-center text-sm rounded-lg px-2 py-1.5 font-medium transition ${
                            p.active
                              ? 'bg-green-50 text-green-600 hover:bg-green-100'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                          {p.active ? 'Ativo' : 'Inativo'}
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="text-sm text-red-500 hover:text-red-600 px-2 py-1.5 font-medium transition"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
