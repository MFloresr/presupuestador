<?php

/*
 * Catálogo de precios del presupuestador. Es la única fuente de verdad: la API calcula con estos
 * valores (en euros, sin IVA) y el frontend solo los muestra. Para cambiar un precio basta con
 * editar este archivo.
 */
return [
    'moneda' => 'EUR',
    'iva' => 21, // por ciento
    'validez_dias' => 30,

    // Webs: cada pack incluye un número de páginas; las demás se cobran aparte.
    'packs' => [
        'esencial' => [
            'nombre' => 'Web esencial',
            'precio' => 650,
            'paginas_incluidas' => 3,
            'descripcion' => 'Presencia básica en internet: una web clara, rápida y adaptada al móvil.',
            'incluye' => [
                '1 a 3 páginas',
                'Adaptada a móvil y ordenador',
                'Formulario de contacto',
                'SEO básico',
                'Páginas legales',
            ],
        ],
        'corporativa' => [
            'nombre' => 'Web corporativa',
            'precio' => 1500,
            'paginas_incluidas' => 8,
            'descripcion' => 'La web completa de un negocio, con formulario que avisa por email.',
            'incluye' => [
                '5 a 8 páginas',
                'Formulario de contacto con aviso por email',
                'SEO básico',
                'Páginas legales',
                'Publicación y dominio configurado',
                '1 idioma',
            ],
        ],
        'panel' => [
            'nombre' => 'Web corporativa con panel',
            'precio' => 3000,
            'paginas_incluidas' => 8,
            'descripcion' => 'Todo lo anterior, con gestor de contenidos que el cliente maneja solo y un blog o panel de datos.',
            'incluye' => [
                'Todo lo de la web corporativa',
                'Gestor de contenidos para el cliente',
                'Blog o panel de datos',
                '2 idiomas',
            ],
        ],
    ],

    // Precio de cada página que supera las incluidas en el pack.
    'pagina_extra' => [
        'simple' => ['nombre' => 'Página adicional', 'precio' => 90, 'descripcion' => 'Contenido estático: servicios, quiénes somos, etc.'],
        'dinamica' => ['nombre' => 'Página adicional con contenido dinámico', 'precio' => 150, 'descripcion' => 'Blog, catálogo, panel o cualquier página que se alimenta de datos.'],
    ],

    'idioma_adicional' => ['nombre' => 'Idioma adicional', 'precio' => 200, 'maximo' => 3],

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
];
