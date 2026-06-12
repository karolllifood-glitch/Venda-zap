import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { API_URL } from '../services/api';

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

export default function StoreForm() {
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    whatsapp_number: '',
    theme_color: '#25D366',
  });
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [slugEdited, setSlugEdited] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/store')
      .then((res) => {
        if (res.data) {
          setForm({
            name: res.data.name || '',
            slug: res.data.slug || '',
            description: res.data.description || '',
            whatsapp_number: res.data.whatsapp_number || '',
            theme_color: res.data.theme_color || '#25D366',
          });
          if (res.data.logo_url) setLogoPreview(`${API_URL}${res.data.logo_url}`);
          setSlugEdited(true);
        }
      })
      .finally(() => setLoadingData(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'name') {
      setForm((prev) => ({
        ...prev,
        name: value,
        slug: slugEdited ? prev.slug : slugify(value),
      }));
      return;
    }

    if (name === 'slug') {
      setSlugEdited(true);
      setForm((prev) => ({ ...prev, slug: slugify(value) }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      if (logo) formData.append('logo', logo);

      await api.post('/store', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Loja salva com sucesso!');
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar loja');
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
        <h1 className="text-xl font-bold mb-1">Configurar loja</h1>
        <p className="text-gray-500 text-sm mb-6">
          Esses dados serão exibidos na sua página pública.
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-3 py-2 mb-4">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 text-green-600 text-sm rounded-lg px-3 py-2 mb-4">{success}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Logo da loja</label>
            <label className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl h-28 w-28 mx-auto cursor-pointer overflow-hidden hover:border-green-400 transition">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-400 text-xs text-center px-2">Escolher logo</span>
              )}
              <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da loja</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Ex: Doces da Maria"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Endereço da loja (slug)</label>
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-green-500">
              <span className="bg-gray-100 text-gray-500 text-sm px-3 py-2 whitespace-nowrap">vendezap.com/loja/</span>
              <input
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                required
                className="flex-1 px-2 py-2 focus:outline-none text-sm min-w-0"
                placeholder="doces-da-maria"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              placeholder="Conte um pouco sobre sua loja"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp (com DDD e código do país)
            </label>
            <input
              type="text"
              name="whatsapp_number"
              value={form.whatsapp_number}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="5547999999999"
            />
            <p className="text-xs text-gray-400 mt-1">Apenas números, sem espaços ou símbolos.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cor do tema</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                name="theme_color"
                value={form.theme_color}
                onChange={handleChange}
                className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
              />
              <span className="text-sm text-gray-500">{form.theme_color}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition disabled:opacity-60"
          >
            {loading ? 'Salvando...' : 'Salvar loja'}
          </button>
        </form>
      </div>
    </div>
  );
}
