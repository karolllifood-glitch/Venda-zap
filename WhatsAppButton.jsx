export default function WhatsAppButton({ phone, productName, price }) {
  const message = encodeURIComponent(
    `Olá! Quero pedir: *${productName}* - R$ ${Number(price).toFixed(2)}`
  );
  const link = `https://wa.me/${phone}?text=${message}`;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold text-center transition"
    >
      Pedir pelo WhatsApp
    </a>
  );
}
