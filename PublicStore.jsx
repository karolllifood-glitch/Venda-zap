import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { API_URL } from '../services/api';
import WhatsAppButton from '../components/WhatsAppButton';

export default function PublicStore() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get(`/public/store/${slug}`)
      .then((res) => setData(res.data))
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4">
        <div>
          <h1 className="text-2xl font-bold mb-2">Loja não encontrada</h1>
          <p className="text-gray-500">Verifique se o endereço está correto.</p>
        </div>
      </div>
    );
  }

  if (!data) return <p className="text-center mt-10 text-gray-500">Carregando...</p>;

  const { store, products } = data;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <header
        className="text-center py-8 px-4"
        style={{ backgroundColor: store.theme_color, color: '#fff' }}
      >
        {store.logo_url && (
          <img
            src={`${API_URL}${store.logo_url}`}
            alt={store.name}
            className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border-4 border-white"
          />
        )}
        <h1 className="text-2xl font-bold">{store.name}</h1>
        {store.description && <p className="opacity-90 mt-1 text-sm max-w-md mx-auto">{store.description}</p>}
      </header>

      <div className="max-w-3xl mx-auto px-4 mt-6">
        {products.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">Nenhum produto disponível no momento.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <div key={p.id} className="bg-white border rounded-xl p-3 flex flex-col gap-2 shadow-sm">
                {p.photo_url ? (
                  <img
                    src={`${API_URL}${p.photo_url}`}
                    alt={p.name}
                    className="rounded-lg h-40 w-full object-cover"
                  />
                ) : (
                  <div className="rounded-lg h-40 w-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
                    Sem foto
                  </div>
                )}
                <h2 className="font-semibold">{p.name}</h2>
                {p.description && <p className="text-gray-500 text-sm">{p.description}</p>}
                <p className="font-bold text-lg">R$ {Number(p.price).toFixed(2)}</p>
                <WhatsAppButton phone={store.whatsapp_number} productName={p.name} price={p.price} />
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-10">Feito com VendeZap</p>
    </div>
  );
}
