<?php

/*
 * Catálogo del presupuestador. Es la única fuente de verdad: la API calcula con estos valores
 * (en euros, sin IVA) y el frontend los muestra, junto con las páginas que se hacen en cada pack.
 * Para cambiar un precio o una página basta con editar este archivo.
 *
 * Cada página lleva una «plantilla»: es el tipo de boceto que dibuja el frontend para enseñarla
 * (inicio, sobre, servicios, detalle, casos, faq, contacto, blog, panel, admin, legal).
 */
return [
    'moneda' => 'EUR',
    'iva' => 21, // por ciento
    'validez_dias' => 30,

    // Webs: cada pack incluye unas páginas (la lista `paginas` debe tener tantas como `paginas_incluidas`).
    'packs' => [
        'esencial' => [
            'nombre' => 'Web esencial',
            'precio' => 650,
            'paginas_incluidas' => 3,
            'descripcion' => 'Presencia básica en internet: una web clara, rápida y adaptada al móvil.',
            'ideal_para' => 'Autónomos y negocios que empiezan y necesitan que los encuentren y los contacten.',
            'incluye' => ['Adaptada a móvil y ordenador', 'Formulario de contacto', 'SEO básico', 'Textos legales'],
            'paginas' => [
                [
                    'clave' => 'inicio', 'nombre' => 'Inicio', 'plantilla' => 'inicio', 'tipo' => 'estatica',
                    'resumen' => 'Tu carta de presentación',
                    'incluye' => ['Un titular claro con lo que haces', 'Tres razones para elegirte', 'Botón de contacto siempre a mano'],
                ],
                [
                    'clave' => 'servicios', 'nombre' => 'Servicios', 'plantilla' => 'servicios', 'tipo' => 'estatica',
                    'resumen' => 'Lo que ofreces, explicado',
                    'incluye' => ['Cada servicio con su descripción', 'Iconos o fotos que lo ilustran', 'Llamada a la acción en cada uno'],
                ],
                [
                    'clave' => 'contacto', 'nombre' => 'Contacto', 'plantilla' => 'contacto', 'tipo' => 'estatica',
                    'resumen' => 'Cómo te encuentran',
                    'incluye' => ['Formulario de contacto', 'Teléfono, WhatsApp y email', 'Mapa y horario'],
                ],
            ],
            'funciones' => [],
        ],
        'corporativa' => [
            'nombre' => 'Web corporativa',
            'precio' => 1500,
            'paginas_incluidas' => 8,
            'descripcion' => 'La web completa de un negocio, con formulario que avisa por email.',
            'ideal_para' => 'Pymes que quieren transmitir confianza y explicar bien cada servicio.',
            'incluye' => ['Formulario con aviso por email', 'SEO básico', 'Textos legales', 'Publicación y dominio configurado', '1 idioma'],
            'paginas' => [
                [
                    'clave' => 'inicio', 'nombre' => 'Inicio', 'plantilla' => 'inicio', 'tipo' => 'estatica',
                    'resumen' => 'Tu carta de presentación',
                    'incluye' => ['Titular y propuesta de valor', 'Servicios destacados', 'Opiniones de clientes y contacto'],
                ],
                [
                    'clave' => 'quienes-somos', 'nombre' => 'Quiénes somos', 'plantilla' => 'sobre', 'tipo' => 'estatica',
                    'resumen' => 'La cara de tu negocio',
                    'incluye' => ['Tu historia y tus valores', 'El equipo con fotos', 'Cifras que generan confianza'],
                ],
                [
                    'clave' => 'servicios', 'nombre' => 'Servicios', 'plantilla' => 'servicios', 'tipo' => 'estatica',
                    'resumen' => 'Todo lo que ofreces de un vistazo',
                    'incluye' => ['Rejilla con cada servicio', 'Descripción corta y enlace al detalle', 'Llamada a la acción'],
                ],
                [
                    'clave' => 'servicio-a', 'nombre' => 'Detalle de servicio A', 'plantilla' => 'detalle', 'tipo' => 'estatica',
                    'resumen' => 'Un servicio a fondo',
                    'incluye' => ['Qué incluye y cómo trabajas', 'Beneficios para el cliente', 'Formulario para pedir información'],
                ],
                [
                    'clave' => 'servicio-b', 'nombre' => 'Detalle de servicio B', 'plantilla' => 'detalle', 'tipo' => 'estatica',
                    'resumen' => 'Otro servicio a fondo',
                    'incluye' => ['La misma estructura clara', 'Pensada para posicionar en buscadores', 'Formulario para pedir información'],
                ],
                [
                    'clave' => 'casos', 'nombre' => 'Casos de éxito', 'plantilla' => 'casos', 'tipo' => 'estatica',
                    'resumen' => 'La prueba de que funciona',
                    'incluye' => ['Proyectos con fotos y resultados', 'Testimonios de clientes', 'Logos de marcas con las que trabajas'],
                ],
                [
                    'clave' => 'faq', 'nombre' => 'Preguntas frecuentes', 'plantilla' => 'faq', 'tipo' => 'estatica',
                    'resumen' => 'Resuelve dudas antes de que llamen',
                    'incluye' => ['Preguntas y respuestas desplegables', 'Agrupadas por temas', 'Enlace al contacto'],
                ],
                [
                    'clave' => 'contacto', 'nombre' => 'Contacto', 'plantilla' => 'contacto', 'tipo' => 'estatica',
                    'resumen' => 'Cómo te encuentran',
                    'incluye' => ['Formulario con aviso por email', 'Teléfono, WhatsApp y email', 'Mapa, horario y redes'],
                ],
            ],
            'funciones' => [],
        ],
        'panel' => [
            'nombre' => 'Web corporativa con panel',
            'precio' => 3000,
            'paginas_incluidas' => 8,
            'descripcion' => 'Todo lo anterior, con gestor de contenidos que el cliente maneja solo y un blog o panel de datos.',
            'ideal_para' => 'Negocios que publican contenido o datos con frecuencia y quieren gestionarlo sin programadores.',
            'incluye' => ['Todo lo de la web corporativa', 'Gestor de contenidos', 'Blog o panel de datos', '2 idiomas'],
            'paginas' => [
                [
                    'clave' => 'inicio', 'nombre' => 'Inicio', 'plantilla' => 'inicio', 'tipo' => 'estatica',
                    'resumen' => 'Tu carta de presentación',
                    'incluye' => ['Titular y propuesta de valor', 'Últimas noticias o datos en directo', 'Opiniones de clientes y contacto'],
                ],
                [
                    'clave' => 'quienes-somos', 'nombre' => 'Quiénes somos', 'plantilla' => 'sobre', 'tipo' => 'estatica',
                    'resumen' => 'La cara de tu negocio',
                    'incluye' => ['Tu historia y tus valores', 'El equipo con fotos', 'Cifras que generan confianza'],
                ],
                [
                    'clave' => 'servicios', 'nombre' => 'Servicios', 'plantilla' => 'servicios', 'tipo' => 'estatica',
                    'resumen' => 'Todo lo que ofreces de un vistazo',
                    'incluye' => ['Rejilla con cada servicio', 'Descripción corta y enlace al detalle', 'Llamada a la acción'],
                ],
                [
                    'clave' => 'servicio-a', 'nombre' => 'Detalle de servicio A', 'plantilla' => 'detalle', 'tipo' => 'estatica',
                    'resumen' => 'Un servicio a fondo',
                    'incluye' => ['Qué incluye y cómo trabajas', 'Beneficios para el cliente', 'Formulario para pedir información'],
                ],
                [
                    'clave' => 'servicio-b', 'nombre' => 'Detalle de servicio B', 'plantilla' => 'detalle', 'tipo' => 'estatica',
                    'resumen' => 'Otro servicio a fondo',
                    'incluye' => ['La misma estructura clara', 'Pensada para posicionar en buscadores', 'Formulario para pedir información'],
                ],
                [
                    'clave' => 'casos', 'nombre' => 'Casos de éxito', 'plantilla' => 'casos', 'tipo' => 'estatica',
                    'resumen' => 'La prueba de que funciona',
                    'incluye' => ['Proyectos con fotos y resultados', 'Testimonios de clientes', 'Logos de marcas con las que trabajas'],
                ],
                [
                    'clave' => 'faq', 'nombre' => 'Preguntas frecuentes', 'plantilla' => 'faq', 'tipo' => 'estatica',
                    'resumen' => 'Resuelve dudas antes de que llamen',
                    'incluye' => ['Preguntas y respuestas desplegables', 'Agrupadas por temas', 'Enlace al contacto'],
                ],
                [
                    'clave' => 'contacto', 'nombre' => 'Contacto', 'plantilla' => 'contacto', 'tipo' => 'estatica',
                    'resumen' => 'Cómo te encuentran',
                    'incluye' => ['Formulario con aviso por email', 'Teléfono, WhatsApp y email', 'Mapa, horario y redes'],
                ],
            ],
            // No cuentan como página: son lo que añade este pack al resto
            'funciones' => [
                [
                    'clave' => 'gestor', 'nombre' => 'Gestor de contenidos', 'plantilla' => 'admin', 'tipo' => 'dinamica',
                    'resumen' => 'Cambia tu web sin programar',
                    'incluye' => ['Zona privada con tu usuario', 'Edita textos, fotos y precios', 'Al publicar, la web se actualiza sola'],
                ],
                [
                    'clave' => 'blog-panel', 'nombre' => 'Blog o panel de datos', 'plantilla' => 'blog', 'tipo' => 'dinamica',
                    'resumen' => 'Contenido que se mueve solo',
                    'incluye' => ['Blog con listado y artículos, o', 'Panel con gráficas e indicadores', 'Tú eliges cuál de los dos'],
                ],
            ],
        ],
    ],

    // Siempre incluidos en cualquier pack; no cuentan como páginas.
    'legales' => [
        'nombre' => 'Textos legales',
        'plantilla' => 'legal',
        'resumen' => 'Aviso legal, privacidad y cookies',
        'incluye' => ['Aviso legal', 'Política de privacidad', 'Política de cookies', 'Revisión jurídica aparte, si la necesitas'],
    ],

    // Precio de cada página que supera las incluidas en el pack.
    'pagina_extra' => [
        'simple' => [
            'nombre' => 'Página adicional', 'precio' => 90, 'plantilla' => 'detalle',
            'descripcion' => 'Contenido que no cambia a menudo.',
            'ejemplos' => ['Equipo', 'Tarifas', 'Galería', 'Condiciones'],
        ],
        'dinamica' => [
            'nombre' => 'Página adicional con contenido dinámico', 'precio' => 150, 'plantilla' => 'blog',
            'descripcion' => 'Se alimenta de datos y se actualiza desde el gestor.',
            'ejemplos' => ['Blog', 'Catálogo de productos', 'Agenda de reservas', 'Panel de datos'],
        ],
    ],

    'idioma_adicional' => ['nombre' => 'Idioma adicional', 'precio' => 200, 'maximo' => 3, 'descripcion' => 'Toda la web traducida y con su propia dirección.'],

    'extras' => [
        'asistente_ia' => ['nombre' => 'Asistente con inteligencia artificial', 'precio' => 450, 'descripcion' => 'Un asistente que responde sobre el contenido de la web.'],
        'analitica_cookies' => ['nombre' => 'Analítica con aviso de cookies', 'precio' => 150, 'descripcion' => 'Estadísticas de visitas y banner de consentimiento.'],
    ],

    // Cuota mensual aparte (alojamiento y dominio al coste).
    'mantenimiento' => [
        'ninguno' => ['nombre' => 'Sin mantenimiento', 'mensual' => 0, 'incluye' => []],
        'basico' => ['nombre' => 'Mantenimiento básico', 'mensual' => 60, 'incluye' => ['Actualizaciones', 'Copias de seguridad', '1 hora de cambios al mes']],
        'plus' => ['nombre' => 'Mantenimiento plus', 'mensual' => 120, 'incluye' => ['Todo lo básico', '3 horas de cambios al mes', 'Respuesta prioritaria']],
    ],

    'limites' => ['paginas_simples' => 40, 'paginas_dinamicas' => 20],

    'condiciones' => [
        'Pago: 50 % al empezar y 50 % al entregar.',
        'Incluye una ronda de cambios. Lo que se salga del acuerdo se factura a hora suelta (30 €/h).',
        'Los plazos empiezan cuando el cliente entrega los textos e imágenes.',
        'Dominio y alojamiento aparte, al coste.',
    ],

    // Envío del presupuesto por correo con Resend (https://resend.com). Sin RESEND_API_KEY el envío no está disponible.
    'correo' => [
        'api_key' => env('RESEND_API_KEY'),
        'url' => env('RESEND_API_URL', 'https://api.resend.com/emails'),
        // Quien recibe cada solicitud
        'destino' => env('CONTACT_TO', 'mrsitofull@gmail.com'),
        // Con el remitente de pruebas de Resend solo se puede enviar al correo de la cuenta.
        'remitente' => env('CONTACT_FROM', 'Presupuestador <onboarding@resend.dev>'),
        // Enviar también una copia al cliente: requiere un dominio verificado en Resend (CONTACT_FROM de ese dominio).
        'copia_al_cliente' => (bool) env('PRESUPUESTO_AL_CLIENTE', false),
        // Orígenes permitidos para este formulario (la web del frontend), separados por comas.
        'origenes' => array_filter(array_map('trim', explode(',', (string) env('FRONTEND_URL', 'http://localhost:4200')))),
    ],
];
