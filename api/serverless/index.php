<?php

/*
 * Punto de entrada para Vercel (runtime vercel-php, no oficial): toda la aplicación Laravel es una
 * única función serverless que reenvía cada petición al index.php normal de Laravel.
 *
 * Está en «serverless/» y no en «api/» a propósito: si el directorio de la función se llama como el
 * prefijo de las rutas (/api), Symfony lo toma como base de la URL y Laravel responde 404 en /api/*.
 * El sistema de archivos de Vercel es de solo lectura salvo /tmp; por eso vercel.json mueve ahí las cachés.
 */

require __DIR__.'/../public/index.php';
