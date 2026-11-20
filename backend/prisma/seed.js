'use strict';

/**
 * Datos de ejemplo de Olympus Gym.
 *
 *   npm run seed         -> crea lo que falte, respeta lo que ya existe
 *   npm run seed:reset   -> borra catalogo, planes, novedades, testimonios,
 *                           ajustes y pedidos, y los vuelve a crear
 *
 * IMPORTANTE: precios, metricas, horarios y direccion son valores de ejemplo.
 * Estan pensados para la demostracion y deben reemplazarse con los datos
 * reales del gimnasio desde el panel administrativo.
 */

const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');
const env = require('../src/lib/env');
const { slugify } = require('../src/lib/slug');

const RESET = process.argv.includes('--reset');

/* -------------------------------------------------------------------------- */
/* Categorias                                                                  */
/* -------------------------------------------------------------------------- */

const categories = [
  { name: 'Proteinas', description: 'Whey, caseina, vegana y ganadores de peso.', position: 1 },
  { name: 'Creatinas', description: 'Monohidratada y HCL para fuerza y volumen.', position: 2 },
  { name: 'Pre-Entrenos', description: 'Energia y foco antes de entrenar.', position: 3 },
  { name: 'Aminoacidos', description: 'BCAA, EAA y glutamina para la recuperacion.', position: 4 },
  { name: 'Quemadores', description: 'Termogenicos y L-carnitina.', position: 5 },
  { name: 'Vitaminas', description: 'Multivitaminicos y micronutrientes.', position: 6 },
  { name: 'Hidratacion', description: 'Isotonicos y electrolitos.', position: 7 },
  { name: 'Snacks', description: 'Barras y snacks altos en proteina.', position: 8 },
  { name: 'Accesorios', description: 'Guantes, shakers, cinturones y mas.', position: 9 },
];

/* -------------------------------------------------------------------------- */
/* Productos (catalogo de ejemplo: reemplazar por el catalogo real)            */
/* -------------------------------------------------------------------------- */

const products = [
  // Proteinas
  {
    name: 'Proteina Whey Isolate 2 lb',
    category: 'Proteinas',
    priceCop: 189000,
    stock: 18,
    featured: true,
    brand: 'Olympus Nutrition',
    description:
      'Proteina aislada de suero de leche con 27 g de proteina por servicio y menos de 1 g de grasa. Absorcion rapida, ideal para el post-entreno. Sabor chocolate.',
    image: 'proteina-1.webp',
  },
  {
    name: 'Proteina Whey Concentrada 5 lb',
    category: 'Proteinas',
    priceCop: 285000,
    stock: 12,
    brand: 'Olympus Nutrition',
    description:
      'Presentacion rendidora de 5 libras con 24 g de proteina por medida. Excelente relacion precio-calidad para quienes entrenan todos los dias. Sabor vainilla.',
    image: 'proteina-2.webp',
  },
  {
    name: 'Proteina Vegana de Arveja 2 lb',
    category: 'Proteinas',
    priceCop: 165000,
    stock: 7,
    brand: 'Verde Fuerte',
    description:
      'Proteina 100 % vegetal a base de arveja y arroz, sin lactosa ni gluten. Perfil completo de aminoacidos y digestion suave.',
    image: 'proteina-3.webp',
  },
  {
    name: 'Ganador de Peso Masa 3 kg',
    category: 'Proteinas',
    priceCop: 215000,
    stock: 9,
    brand: 'Olympus Nutrition',
    description:
      'Formula alta en calorias con carbohidratos complejos y proteina para quienes buscan ganar masa muscular. Mezcla facil con agua o leche.',
    image: 'proteina-2.webp',
  },
  // Creatinas
  {
    name: 'Creatina Monohidratada Micronizada 300 g',
    category: 'Creatinas',
    priceCop: 98000,
    stock: 24,
    featured: true,
    brand: 'Olympus Nutrition',
    description:
      'Creatina monohidratada micronizada sin sabor, 100 % pura. Aumenta la fuerza y el rendimiento en series cortas e intensas. 60 porciones de 5 g.',
    image: 'creatina.webp',
  },
  {
    name: 'Creatina HCL 150 g',
    category: 'Creatinas',
    priceCop: 115000,
    stock: 10,
    brand: 'Titan Labs',
    description:
      'Clorhidrato de creatina de alta solubilidad: menos retencion de liquidos y dosis mas pequenas que la monohidratada.',
    image: 'creatina.webp',
  },
  // Pre-entrenos
  {
    name: 'Pre-Entreno Explosivo 300 g',
    category: 'Pre-Entrenos',
    priceCop: 135000,
    stock: 15,
    featured: true,
    brand: 'Titan Labs',
    description:
      'Mezcla de cafeina, beta-alanina y citrulina para energia sostenida y mejor bombeo muscular. Sabor frutos rojos.',
    image: 'pre-entreno.webp',
  },
  {
    name: 'Pre-Entreno sin Estimulantes 250 g',
    category: 'Pre-Entrenos',
    priceCop: 120000,
    stock: 8,
    brand: 'Titan Labs',
    description:
      'Formula sin cafeina para entrenar de noche sin afectar el descanso. Aporta citrulina, taurina y electrolitos.',
    image: 'pre-entreno.webp',
  },
  {
    name: 'Oxido Nitrico Pump 240 g',
    category: 'Pre-Entrenos',
    priceCop: 128000,
    stock: 0,
    inStock: false,
    brand: 'Titan Labs',
    description:
      'Potenciador de oxido nitrico con arginina y citrulina malato para maximizar la congestion muscular durante la rutina.',
    image: 'pre-entreno.webp',
  },
  // Aminoacidos
  {
    name: 'BCAA 2:1:1 en Polvo 300 g',
    category: 'Aminoacidos',
    priceCop: 89000,
    stock: 20,
    brand: 'Olympus Nutrition',
    description:
      'Aminoacidos ramificados en proporcion 2:1:1 para proteger la masa muscular durante el entrenamiento. Sabor limon.',
    image: 'aminoacidos.webp',
  },
  {
    name: 'Glutamina Micronizada 300 g',
    category: 'Aminoacidos',
    priceCop: 95000,
    stock: 14,
    brand: 'Olympus Nutrition',
    description:
      'L-glutamina pura sin sabor. Apoya la recuperacion muscular y el sistema inmune en etapas de alta carga de entrenamiento.',
    image: 'aminoacidos.webp',
  },
  {
    name: 'EAA Aminoacidos Esenciales 240 g',
    category: 'Aminoacidos',
    priceCop: 112000,
    stock: 6,
    brand: 'Verde Fuerte',
    description:
      'Los nueve aminoacidos esenciales en una sola mezcla. Util para quienes siguen dietas bajas en proteina animal.',
    image: 'aminoacidos.webp',
  },
  // Quemadores
  {
    name: 'Termogenico Quemador 60 capsulas',
    category: 'Quemadores',
    priceCop: 92000,
    stock: 11,
    brand: 'Titan Labs',
    description:
      'Capsulas con cafeina, te verde y pimienta negra que acompanan un plan de definicion. Usar siempre junto a dieta y entrenamiento.',
    image: 'quemador.webp',
  },
  {
    name: 'L-Carnitina Liquida 480 ml',
    category: 'Quemadores',
    priceCop: 78000,
    stock: 0,
    inStock: false,
    brand: 'Olympus Nutrition',
    description:
      'L-carnitina liquida de rapida absorcion que ayuda a usar la grasa como fuente de energia durante el cardio.',
    image: 'quemador.webp',
  },
  // Vitaminas
  {
    name: 'Multivitaminico Deportivo 60 tabletas',
    category: 'Vitaminas',
    priceCop: 65000,
    stock: 22,
    brand: 'Verde Fuerte',
    description:
      'Complejo de vitaminas y minerales formulado para personas activas. Una tableta diaria cubre los micronutrientes clave.',
    image: 'vitaminas.webp',
  },
  {
    name: 'Omega 3 Ultra 90 capsulas',
    category: 'Vitaminas',
    priceCop: 72000,
    stock: 16,
    brand: 'Verde Fuerte',
    description:
      'Aceite de pescado concentrado con EPA y DHA. Apoya la salud cardiovascular y articular de quienes entrenan fuerte.',
    image: 'vitaminas.webp',
  },
  {
    name: 'Vitamina C + Zinc 60 tabletas',
    category: 'Vitaminas',
    priceCop: 38000,
    stock: 30,
    brand: 'Verde Fuerte',
    description:
      'Refuerzo antioxidante e inmunologico para sostener la constancia en temporadas de mucha carga.',
    image: 'vitaminas.webp',
  },
  // Hidratacion
  {
    name: 'Bebida Isotonica en Polvo 500 g',
    category: 'Hidratacion',
    priceCop: 45000,
    stock: 19,
    brand: 'Olympus Nutrition',
    description:
      'Reposicion de sales minerales y carbohidratos para sesiones largas de cardio o entrenamientos en clima caliente.',
    image: 'hidratacion.webp',
  },
  {
    name: 'Electrolitos en Sobres (caja x 12)',
    category: 'Hidratacion',
    priceCop: 32000,
    stock: 25,
    brand: 'Olympus Nutrition',
    description:
      'Sobres individuales de electrolitos sin azucar. Faciles de llevar en el morral para el entrenamiento diario.',
    image: 'hidratacion.webp',
  },
  // Snacks
  {
    name: 'Barra Proteica 20 g (unidad)',
    category: 'Snacks',
    priceCop: 8500,
    stock: 60,
    brand: 'Olympus Nutrition',
    description:
      'Barra con 20 g de proteina y bajo contenido de azucar. El snack perfecto antes o despues de entrenar.',
    image: 'snack.webp',
  },
  {
    name: 'Caja de Barras Proteicas x 12',
    category: 'Snacks',
    priceCop: 92000,
    stock: 13,
    brand: 'Olympus Nutrition',
    description:
      'Doce barras proteicas surtidas a precio de caja. Ideal para tener la semana resuelta.',
    image: 'snack.webp',
  },
  {
    name: 'Mantequilla de Mani Natural 500 g',
    category: 'Snacks',
    priceCop: 28000,
    stock: 17,
    brand: 'Verde Fuerte',
    description:
      'Solo mani tostado y molido, sin azucar ni aceites anadidos. Grasa saludable para sumar calorias de calidad.',
    image: 'snack.webp',
  },
  // Accesorios
  {
    name: 'Guantes de Entrenamiento Olympus',
    category: 'Accesorios',
    priceCop: 48000,
    stock: 21,
    brand: 'Olympus Gym',
    description:
      'Guantes con palma acolchada y muneca ajustable para proteger las manos en jalones, peso muerto y barra.',
    image: 'accesorio-1.webp',
  },
  {
    name: 'Shaker Olympus 600 ml',
    category: 'Accesorios',
    priceCop: 26000,
    stock: 40,
    featured: true,
    brand: 'Olympus Gym',
    description:
      'Vaso mezclador libre de BPA con rejilla antigrumos y marcas de medida. Lleva tu batido a donde vayas.',
    image: 'accesorio-2.webp',
  },
  {
    name: 'Cinturon de Levantamiento de Pesas',
    category: 'Accesorios',
    priceCop: 135000,
    stock: 8,
    brand: 'Olympus Gym',
    description:
      'Cinturon reforzado que estabiliza la zona lumbar en sentadilla y peso muerto. Tallas S a XL disponibles en sede.',
    image: 'accesorio-1.webp',
  },
];

/* -------------------------------------------------------------------------- */
/* Planes (PRECIOS DE EJEMPLO - confirmar con el cliente)                      */
/* -------------------------------------------------------------------------- */

const plans = [
  {
    name: 'Basico',
    priceCop: 65000,
    period: 'mes',
    description: 'Para empezar con lo esencial y a tu ritmo.',
    benefits: [
      'Acceso a sala de musculacion',
      'Zona de cardio',
      'Rutina inicial de bienvenida',
      'Horario completo de lunes a sabado',
    ],
    position: 1,
  },
  {
    name: 'Olympus',
    priceCop: 85000,
    period: 'mes',
    description: 'El favorito: entrena completo y con acompanamiento.',
    benefits: [
      'Todo lo del plan Basico',
      'Clases grupales y entrenamiento funcional',
      'Plan de entrenamiento personalizado',
      'Toma de medidas antropometricas',
      'Asesoria nutricional basica',
    ],
    highlighted: true,
    badge: 'MAS ELEGIDO',
    position: 2,
  },
  {
    name: 'Premium',
    priceCop: 120000,
    period: 'mes',
    description: 'Seguimiento cercano para objetivos exigentes.',
    benefits: [
      'Todo lo del plan Olympus',
      'Entrenador asignado',
      'Seguimiento mensual de progreso',
      'Descuento en la tienda de suplementos',
      'Invitado gratis una vez al mes',
    ],
    position: 3,
  },
];

/* -------------------------------------------------------------------------- */
/* Jornadas y novedades                                                        */
/* -------------------------------------------------------------------------- */

const announcements = [
  {
    title: 'Jornada de toma de medidas antropometricas',
    description:
      'Ven y conoce tu progreso real. Mediremos peso, porcentaje de grasa, masa muscular y perimetros para ajustar tu entrenamiento con datos y no con suposiciones.',
    eventDate: new Date('2025-11-02T08:00:00.000Z'),
    eventTime: '8:00 a. m. a 1:00 p. m.',
    note: 'Recuerda tener tu mensualidad activa para poder participar.',
    imageUrl: '/img/jornada-medidas.webp',
    ctaLabel: 'Agendar mi cita',
    position: 1,
  },
  {
    title: 'Este mes, entrenar acompanado tiene premio',
    description:
      'Trae a esa persona que siempre dice "manana empiezo". Si se inscribe contigo, los dos reciben un beneficio especial en su mensualidad. Preguntanos en recepcion.',
    eventTime: 'Durante todo el mes',
    note: 'Aplica para nuevas inscripciones presentando los dos documentos.',
    imageUrl: '/img/jornada-acompanado.webp',
    ctaLabel: 'Quiero el beneficio',
    position: 2,
  },
];

/* -------------------------------------------------------------------------- */
/* Testimonios                                                                 */
/* -------------------------------------------------------------------------- */

const testimonials = [
  {
    name: 'Laura Medina',
    role: 'Afiliada desde 2023',
    message:
      'Llegue sin saber nada de pesas y los instructores me armaron una rutina desde cero. Hoy entreno cinco dias a la semana y no cambio este gimnasio por nada.',
    position: 1,
  },
  {
    name: 'Andres Pinzon',
    role: 'Plan Olympus',
    message:
      'Lo que mas valoro es la toma de medidas. Ver los numeros cada mes me mantiene enfocado y se exactamente que estoy mejorando.',
    position: 2,
  },
  {
    name: 'Carolina Rojas',
    role: 'Entrenamiento funcional',
    message:
      'Las clases funcionales son exigentes pero el ambiente es muy chevere. Se siente que todos se apoyan y eso motiva a volver.',
    position: 3,
  },
  {
    name: 'Jhon Fredy Castro',
    role: 'Afiliado desde 2021',
    message:
      'Las maquinas siempre estan en buen estado y el lugar es limpio. Para ser de Villapinzon, la dotacion sorprende.',
    position: 4,
  },
  {
    name: 'Daniela Suarez',
    role: 'Plan Premium',
    message:
      'Tener un entrenador pendiente de mi tecnica me quito el miedo a entrenar fuerte. Baje medidas sin pasar hambre.',
    position: 5,
  },
  {
    name: 'Miguel Angel Torres',
    role: 'Musculacion',
    message:
      'Compro la proteina y la creatina ahi mismo, sin pedir domicilios a Bogota. Muy comodo y el precio es justo.',
    position: 6,
  },
];

/* -------------------------------------------------------------------------- */
/* Ajustes del sitio                                                           */
/* -------------------------------------------------------------------------- */

const settings = [
  // Hero
  { key: 'hero_badge', value: 'Gimnasio en Villapinzon, Cundinamarca', label: 'Etiqueta del hero', group: 'hero', position: 1 },
  { key: 'hero_title_start', value: 'CONSTRUYE TU', label: 'Titulo (primera parte)', group: 'hero', position: 2 },
  { key: 'hero_title_highlight', value: 'FUERZA', label: 'Palabra resaltada en amarillo', group: 'hero', position: 3 },
  { key: 'hero_title_end', value: 'EN OLYMPUS', label: 'Titulo (ultima parte)', group: 'hero', position: 4 },
  {
    key: 'hero_subtitle',
    value:
      'Musculacion, cardio y entrenamiento funcional con acompanamiento real. Ven, mide tu punto de partida y empieza hoy.',
    label: 'Subtitulo del hero',
    group: 'hero',
    type: 'textarea',
    position: 5,
  },
  { key: 'hero_cta_primary', value: 'Empieza ahora', label: 'Boton principal', group: 'hero', position: 6 },
  { key: 'hero_cta_secondary', value: 'Conoce Olympus', label: 'Boton secundario', group: 'hero', position: 7 },

  // Metricas (valores de ejemplo)
  { key: 'metric_1_value', value: '350', label: 'Metrica 1 - valor', group: 'metricas', type: 'number', position: 1 },
  { key: 'metric_1_label', value: 'Afiliados activos', label: 'Metrica 1 - texto', group: 'metricas', position: 2 },
  { key: 'metric_2_value', value: '8', label: 'Metrica 2 - valor', group: 'metricas', type: 'number', position: 3 },
  { key: 'metric_2_label', value: 'Anos de oficio', label: 'Metrica 2 - texto', group: 'metricas', position: 4 },
  { key: 'metric_3_value', value: '6', label: 'Metrica 3 - valor', group: 'metricas', type: 'number', position: 5 },
  { key: 'metric_3_label', value: 'Instructores certificados', label: 'Metrica 3 - texto', group: 'metricas', position: 6 },
  { key: 'metric_4_value', value: '14', label: 'Metrica 4 - valor', group: 'metricas', type: 'number', position: 7 },
  { key: 'metric_4_label', value: 'Horas abiertos al dia', label: 'Metrica 4 - texto', group: 'metricas', position: 8 },

  // Nosotros
  { key: 'about_years', value: '8', label: 'Anos de oficio (badge)', group: 'nosotros', type: 'number', position: 1 },
  { key: 'about_title_start', value: 'UN GIMNASIO HECHO PARA', label: 'Titulo (primera parte)', group: 'nosotros', position: 2 },
  { key: 'about_title_highlight', value: 'VILLAPINZON', label: 'Palabra resaltada', group: 'nosotros', position: 3 },
  {
    key: 'about_text',
    value:
      'Olympus Gym nacio para que nadie tenga que viajar a otra ciudad por un entrenamiento serio. Somos un espacio amplio, con maquinas en buen estado y gente que te saluda por tu nombre. Aqui no importa si llevas diez anos entrenando o si es tu primera vez: te mostramos como hacerlo bien desde el primer dia.',
    label: 'Texto principal',
    group: 'nosotros',
    type: 'textarea',
    position: 4,
  },
  {
    key: 'about_checks',
    value:
      'Rutina personalizada desde el primer dia\nInstructores en sala en todos los horarios\nToma de medidas para seguir tu progreso\nTienda de suplementos en el mismo lugar',
    label: 'Lista de beneficios (uno por linea)',
    group: 'nosotros',
    type: 'list',
    position: 5,
  },

  // Experiencia / video
  { key: 'experience_title_start', value: 'ASI SE VIVE', label: 'Titulo (primera parte)', group: 'experiencia', position: 1 },
  { key: 'experience_title_highlight', value: 'OLYMPUS', label: 'Palabra resaltada', group: 'experiencia', position: 2 },
  {
    key: 'experience_text',
    value:
      'Pesas, cardio y clases funcionales en un solo lugar. Mira como es entrenar con nosotros y pasa cuando quieras a conocer la sede.',
    label: 'Texto',
    group: 'experiencia',
    type: 'textarea',
    position: 3,
  },
  {
    key: 'video_url',
    value: '',
    label: 'URL del video (si esta vacio abre el Instagram)',
    group: 'experiencia',
    type: 'url',
    position: 4,
  },

  // Contacto
  {
    key: 'contact_address',
    value: 'Calle 4 # 3-45, centro de Villapinzon',
    label: 'Direccion (confirmar con el cliente)',
    group: 'contacto',
    position: 1,
  },
  { key: 'contact_city', value: 'Villapinzon, Cundinamarca', label: 'Ciudad', group: 'contacto', position: 2 },
  { key: 'contact_phone', value: '+57 300 000 0000', label: 'Telefono visible', group: 'contacto', position: 3 },
  {
    key: 'contact_whatsapp',
    value: '573000000000',
    label: 'WhatsApp (formato 573001234567)',
    group: 'contacto',
    position: 4,
  },
  { key: 'contact_email', value: 'contacto@olympusgym.com', label: 'Correo', group: 'contacto', position: 5 },
  {
    key: 'social_instagram',
    value: 'https://www.instagram.com/olympusgym_vi/',
    label: 'Instagram',
    group: 'contacto',
    type: 'url',
    position: 6,
  },
  {
    key: 'social_facebook',
    value: 'https://www.facebook.com/search/top?q=olympus%20gym',
    label: 'Facebook',
    group: 'contacto',
    type: 'url',
    position: 7,
  },
  {
    key: 'maps_query',
    value: 'Olympus Gym Villapinzon',
    label: 'Busqueda para el mapa de Google',
    group: 'contacto',
    position: 8,
  },

  // Horarios
  { key: 'schedule_weekdays', value: '5:00 a. m. - 9:00 p. m.', label: 'Lunes a viernes', group: 'horarios', position: 1 },
  { key: 'schedule_saturday', value: '7:00 a. m. - 4:00 p. m.', label: 'Sabados', group: 'horarios', position: 2 },
  { key: 'schedule_sunday', value: '8:00 a. m. - 1:00 p. m.', label: 'Domingos y festivos', group: 'horarios', position: 3 },

  // CTA final
  { key: 'cta_title_start', value: 'TU MEJOR VERSION', label: 'Titulo CTA (primera parte)', group: 'cta', position: 1 },
  { key: 'cta_title_highlight', value: 'EMPIEZA HOY', label: 'Palabra resaltada', group: 'cta', position: 2 },
  {
    key: 'cta_text',
    value:
      'Escribenos por WhatsApp y te contamos los planes, los horarios y como es tu primera semana en Olympus.',
    label: 'Texto CTA',
    group: 'cta',
    type: 'textarea',
    position: 3,
  },
];

/* -------------------------------------------------------------------------- */
/* Ejecucion                                                                   */
/* -------------------------------------------------------------------------- */

async function resetData() {
  console.log('> Borrando datos anteriores (--reset)...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.siteSetting.deleteMany();
}

async function seedAdmin() {
  if (!env.adminEmail || !env.adminPassword) {
    console.log('! ADMIN_EMAIL / ADMIN_PASSWORD no estan definidos: no se creo el administrador.');
    return;
  }

  const email = env.adminEmail.toLowerCase().trim();
  const existing = await prisma.admin.findUnique({ where: { email } });

  if (existing) {
    console.log(`> El administrador ya existe (${email}). No se modifico su contrasena.`);
    return;
  }

  await prisma.admin.create({
    data: {
      email,
      name: env.adminName,
      passwordHash: await bcrypt.hash(env.adminPassword, 12),
    },
  });
  console.log(`> Administrador creado: ${email}`);
}

async function seedCatalog() {
  const categoryIds = {};

  for (const category of categories) {
    const slug = slugify(category.name);
    const record = await prisma.category.upsert({
      where: { slug },
      update: { name: category.name, description: category.description, position: category.position },
      create: { ...category, slug },
    });
    categoryIds[category.name] = record.id;
  }
  console.log(`> ${categories.length} categorias listas`);

  let created = 0;
  for (const [index, product] of products.entries()) {
    const slug = slugify(product.name);
    const data = {
      name: product.name,
      slug,
      description: product.description,
      priceCop: product.priceCop,
      stock: product.stock,
      inStock: product.inStock !== false && product.stock > 0,
      featured: Boolean(product.featured),
      active: true,
      brand: product.brand || null,
      position: index,
      categoryId: categoryIds[product.category],
    };

    const record = await prisma.product.upsert({ where: { slug }, update: data, create: data });

    const imageUrl = `/img/productos/${product.image}`;
    const hasImage = await prisma.productImage.findFirst({ where: { productId: record.id } });
    if (!hasImage) {
      await prisma.productImage.create({
        data: { productId: record.id, url: imageUrl, alt: product.name, position: 0 },
      });
    }
    created += 1;
  }
  console.log(`> ${created} productos listos`);
}

async function seedPlans() {
  for (const plan of plans) {
    const slug = slugify(plan.name);
    const data = {
      name: plan.name,
      slug,
      priceCop: plan.priceCop,
      period: plan.period,
      description: plan.description,
      benefits: JSON.stringify(plan.benefits),
      highlighted: Boolean(plan.highlighted),
      badge: plan.badge || null,
      position: plan.position,
      active: true,
    };
    await prisma.plan.upsert({ where: { slug }, update: data, create: data });
  }
  console.log(`> ${plans.length} planes listos`);
}

async function seedAnnouncements() {
  for (const announcement of announcements) {
    const existing = await prisma.announcement.findFirst({ where: { title: announcement.title } });
    if (existing) {
      await prisma.announcement.update({ where: { id: existing.id }, data: announcement });
    } else {
      await prisma.announcement.create({ data: announcement });
    }
  }
  console.log(`> ${announcements.length} novedades listas`);
}

async function seedTestimonials() {
  for (const testimonial of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { name: testimonial.name } });
    if (existing) {
      await prisma.testimonial.update({ where: { id: existing.id }, data: testimonial });
    } else {
      await prisma.testimonial.create({ data: testimonial });
    }
  }
  console.log(`> ${testimonials.length} testimonios listos`);
}

async function seedSettings() {
  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      // No pisamos el valor si el cliente ya lo edito desde el panel.
      update: { label: setting.label, group: setting.group, type: setting.type || 'text', position: setting.position },
      create: {
        key: setting.key,
        value: setting.value,
        label: setting.label,
        group: setting.group,
        type: setting.type || 'text',
        position: setting.position,
      },
    });
  }
  console.log(`> ${settings.length} ajustes del sitio listos`);
}

async function main() {
  console.log('--- Seed de Olympus Gym ---');
  if (RESET) await resetData();

  await seedAdmin();
  await seedCatalog();
  await seedPlans();
  await seedAnnouncements();
  await seedTestimonials();
  await seedSettings();

  console.log('--- Listo. Recuerda reemplazar los datos de ejemplo por los reales. ---');
}

main()
  .catch((error) => {
    console.error('El seed fallo:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
