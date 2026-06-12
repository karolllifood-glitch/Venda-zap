import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { API_URL } from '../services/api';

export default function ProductForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    active: true,
    photo_url: '',
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditing);

  useEffect(() => {
    if (!isEditing) return;

    api.get('/products').then((res) => {
      const product = res.data.find((p) => String(p.id) === id);
      if (product) {
        setForm({
          name: product.name,
          description: product.description || '',
          price: product.price,
          active: product.active,
          photo_url: product.photo_url || '',
        });
        if (product.photo_url) {
          setPreview(`${API_URL}${product.photo_url}`);
        }
      }
      setLoadingData(false);
    });
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('active', form.active);
      if (photo) formData.append('photo', photo);
      if (isEditing && form.photo_url) formData.append('photo_url', form.photo_url);

      if (isEditing) {
        await api.put(`/products/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar produto');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <p className="text-center mt-10 text-gray-500">Carregando...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-xl font-bold mb-1">
          {isEditing ? 'Editar produto' : 'Novo produto'}
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          Preencha as informações do produto.
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Photo upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto do produto</label>
            <label className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl h-40 cursor-pointer overflow-hidden hover:border-green-400 transition">
              {preview ? (
                <img src={preview} alt="Pré-visualização" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400 text-sm text-center px-4">
                  Toque para escolher uma foto
                </span>
              )}
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do produto</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Ex: Brigadeiro gourmet"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              placeholder="Detalhes do produto"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="0,00"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={handleChange}
              id="active"
              className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
            />
            <label htmlFor="active" className="text-sm text-gray-700">
              Produto ativo (visível na loja)
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition disabled:opacity-60"
          >
            {loading ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Adicionar produto'}
          </button>
        </form>
      </div>
    </div>
  );
}
