/**
 * Dados padrão do restaurante.
 * Estrutura preparada para migração futura para API/backend.
 */
const DEFAULT_DATA = {
  restaurant: {
    name: 'Churrascaria e Pizzaria Forno & Lenha',
    tagline: 'O sabor autêntico da brasa e do forno a lenha',
    welcomeMessage: 'Seja bem-vindo! Preparamos cada prato com paixão, tradição e o calor da lenha. Venha viver uma experiência gastronômica inesquecível.',
  },

  hours: {
    periods: [
      { start: '11:00', end: '14:00' },
      { start: '18:00', end: '00:00' },
    ],
    days: {
      monday: true,
      tuesday: false,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: true,
      sunday: true,
    },
    holidays: [],
    dayLabels: {
      monday: 'Segunda-feira',
      tuesday: 'Terça-feira',
      wednesday: 'Quarta-feira',
      thursday: 'Quinta-feira',
      friday: 'Sexta-feira',
      saturday: 'Sábado',
      sunday: 'Domingo',
    },
  },

  contact: {
    whatsapp: '5511999999999',
    whatsappDisplay: '(11) 99999-9999',
    address: 'Rua das Brasa, 123 — Centro, São Paulo — SP',
    email: 'contato@fornoelenha.com.br',
    mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.197576!2d-46.633309!3d-23.550520!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDMzJzAxLjkiUyA0NsKwMzcnNTkuOSJX!5e0!3m2!1spt-BR!2sbr!4v1',
  },

  menu: {
    categories: [
      {
        id: 'carnes',
        name: 'Carnes na Brasa',
        items: [
          {
            id: 'picanha',
            name: 'Picanha na Brasa',
            description: 'Corte nobre grelhado na brasa, servido com farofa, vinagrete e arroz.',
            price: 89.90,
            image: 'https://images.unsplash.com/photo-1558030006-450675393462?w=600&h=400&fit=crop',
          },
          {
            id: 'costela',
            name: 'Costela Assada',
            description: 'Costela bovina assada lentamente por 8 horas, desmanchando na boca.',
            price: 79.90,
            image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=400&fit=crop',
          },
          {
            id: 'frango',
            name: 'Frango Caipira',
            description: 'Frango inteiro assado na brasa com temperos especiais da casa.',
            price: 49.90,
            image: 'https://images.unsplash.com/photo-1598103442097-40b49535e052?w=600&h=400&fit=crop',
          },
          {
            id: 'linguica',
            name: 'Linguiça Artesanal',
            description: 'Linguiça toscana defumada na brasa, acompanhada de pão de alho.',
            price: 39.90,
            image: 'https://images.unsplash.com/photo-1529042410699-3c4691f0b700?w=600&h=400&fit=crop',
          },
        ],
      },
      {
        id: 'pizzas',
        name: 'Pizzas Artesanais',
        items: [
          {
            id: 'margherita',
            name: 'Margherita',
            description: 'Molho de tomate San Marzano, mussarela de búfala e manjericão fresco.',
            price: 59.90,
            image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80b002?w=600&h=400&fit=crop',
          },
          {
            id: 'calabresa',
            name: 'Calabresa Especial',
            description: 'Calabresa artesanal, cebola roxa, azeitonas e orégano no forno a lenha.',
            price: 54.90,
            image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&h=400&fit=crop',
          },
          {
            id: 'quatro-queijos',
            name: 'Quatro Queijos',
            description: 'Mussarela, gorgonzola, parmesão e provolone gratinados à perfeição.',
            price: 64.90,
            image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop',
          },
          {
            id: 'portuguesa',
            name: 'Portuguesa',
            description: 'Presunto, ovos, cebola, azeitonas, mussarela e pimentão assado.',
            price: 57.90,
            image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop',
          },
        ],
      },
      {
        id: 'bebidas',
        name: 'Bebidas',
        items: [
          {
            id: 'suco-natural',
            name: 'Suco Natural',
            description: 'Laranja, abacaxi, maracujá ou limão — feito na hora.',
            price: 12.90,
            image: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=600&h=400&fit=crop',
          },
          {
            id: 'refrigerante',
            name: 'Refrigerante',
            description: 'Coca-Cola, Guaraná ou Sprite — lata 350ml.',
            price: 8.90,
            image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=600&h=400&fit=crop',
          },
          {
            id: 'cerveja-artesanal',
            name: 'Cerveja Artesanal',
            description: 'Seleção de cervejas artesanais locais — consulte opções.',
            price: 18.90,
            image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=600&h=400&fit=crop',
          },
          {
            id: 'agua',
            name: 'Água Mineral',
            description: 'Com ou sem gás — 500ml.',
            price: 5.90,
            image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600&h=400&fit=crop',
          },
        ],
      },
      {
        id: 'sobremesas',
        name: 'Sobremesas',
        items: [
          {
            id: 'petit-gateau',
            name: 'Petit Gateau',
            description: 'Bolo de chocolate quente com recheio cremoso e sorvete de baunilha.',
            price: 29.90,
            image: 'https://images.unsplash.com/photo-1624353365286-3d8fee62a165?w=600&h=400&fit=crop',
          },
          {
            id: 'pudim',
            name: 'Pudim de Leite',
            description: 'Pudim caseiro com calda de caramelo — receita da vovó.',
            price: 18.90,
            image: 'https://images.unsplash.com/photo-1587314162875-9266fdef64d8?w=600&h=400&fit=crop',
          },
          {
            id: 'tiramisu',
            name: 'Tiramisù',
            description: 'Clássico italiano com mascarpone, café espresso e cacau.',
            price: 24.90,
            image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&h=400&fit=crop',
          },
        ],
      },
    ],
  },

  gallery: [
    {
      id: 'g1',
      title: 'Ambiente Interno',
      description: 'Salão aconchegante com decoração rústica e iluminação acolhedora.',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
      category: 'ambiente',
    },
    {
      id: 'g2',
      title: 'Mesas',
      description: 'Mesas de madeira maciça para momentos especiais em família.',
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop',
      category: 'mesas',
    },
    {
      id: 'g3',
      title: 'Churrasqueira',
      description: 'Nossa churrasqueira de alvenaria, coração do sabor autêntico.',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop',
      category: 'churrasqueira',
    },
    {
      id: 'g4',
      title: 'Forno a Lenha',
      description: 'Forno italiano a lenha para pizzas com massa crocante e leve.',
      image: 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=800&h=600&fit=crop',
      category: 'forno',
    },
    {
      id: 'g5',
      title: 'Área Externa',
      description: 'Espaço ao ar livre perfeito para noites agradáveis.',
      image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&h=600&fit=crop',
      category: 'area',
    },
    {
      id: 'g6',
      title: 'Bar e Adega',
      description: 'Seleção de vinhos e drinks para harmonizar com seu prato.',
      image: 'https://images.unsplash.com/photo-1578474846511-04ba265f8881?w=800&h=600&fit=crop',
      category: 'ambiente',
    },
  ],

  reservations: [],

  texts: {
    deliveryClosedMessage: 'Pedidos fechados no momento. Nosso horário de atendimento é das 11:00 às 14:00 e das 18:00 às 00:00. Terça-feira fechado.',
    deliveryOpenMessage: 'Faça seu pedido pelo WhatsApp!',
  },
};

if (typeof module !== 'undefined') module.exports = DEFAULT_DATA;
