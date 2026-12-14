---
title: Cómo instalar Google Analytics
public: true
---

Google Analytics te dice cuántas personas visitan tu sitio web y qué hacen en él. Esta guía explica qué es, qué necesita tu sitio antes de que lo instalemos y qué parte configuras tú.

## Qué hace Google Analytics y por qué usarlo

[Google Analytics](https://marketingplatform.google.com/about/analytics/) es una herramienta de Google que mide cómo usa la gente tu sitio web. Te muestra cosas como:

- Cuántas personas lo visitan, y cuándo
- Qué páginas miran
- Cómo te encontraron (una búsqueda en Google, redes sociales, otro sitio web)
- Qué dispositivos usan y, más o menos, desde dónde te visitan

![el informe Inicio de Google Analytics, con las visitas a lo largo del tiempo](/todo-image.png)

Con esto puedes ver qué funciona en tu sitio y qué no, y tomar decisiones con números reales.

Importante:

- Es gratis.
- Se deben de aceptar las cookies (esto conforme el GRDP).

## Antes de empezar: tus usuarios deben aceptar las cookies (GDPR)

Instalar Google Analytics significa que tenemos que poner un aviso de cookies en tu sitio.

**Por qué:** Google Analytics guarda un pequeño archivo, llamado cookie, en el navegador de cada visitante para poder distinguir a unos de otros. También recoge datos como su dispositivo y su ubicación aproximada. Según la ley GDPR necesitas el permiso de tus visitantes antes de hacerlo.

**Qué significa para tu sitio:**

- **Un cookies banner.** Pregunta a los visitantes si aceptan las cookies. Aceptar y rechazar tienen que ser igual de fáciles, y Google Analytics no se carga hasta que el visitante acepta.
- **Una opción de preferencias.** Un pequeño botón que se queda en la página, para que los visitantes puedan cambiar de opinión cuando quieran.
- **Una actualización de tu política de privacidad.** Tu política de privacidad tiene que decir que usas Google Analytics, qué datos recoge y para qué.

![un aviso de cookies con los botones Aceptar y Rechazar iguales, y el botón de preferencias que se queda en la página](/todo-image.png)

## Crear tu cuenta y una propiedad de Google Analytics

Necesitas una cuenta de Google (una dirección de Gmail sirve). En Google Analytics, la **cuenta** es tu negocio y la **propiedad** es tu sitio web.

Algunos botones se llaman un poco distinto según el español que uses en Google. Cuando cambian, ponemos primero el nombre de España y, entre paréntesis, el de Latinoamérica.

1. Ve a [analytics.google.com](https://analytics.google.com) e inicia sesión con tu cuenta de Google.
2. Haz clic en **Empezar a medir** (**Comenzar a medir**).
3. Escribe un nombre para la cuenta, por ejemplo el nombre de tu negocio. Elige qué datos quieres compartir con Google y haz clic en **Siguiente**.
4. Escribe un nombre para la propiedad, por ejemplo "Sitio web de Mi Negocio". Elige tu zona horaria y tu moneda, y haz clic en **Siguiente**.
5. Elige la categoría de sector y el tamaño de tu empresa, y haz clic en **Siguiente**.
6. Elige para qué quieres usar Google Analytics y haz clic en **Crear**.
7. Acepta los Términos del Servicio de Analytics y la Adenda sobre Tratamiento de Datos (las Condiciones del Servicio de Analytics y la Enmienda de Tratamiento de Datos).

![la pantalla de bienvenida de Google Analytics con el botón Empezar a medir](/todo-image.png)

![el formulario de la propiedad (nombre de la propiedad, zona horaria, moneda)](/todo-image.png)

## Crear un flujo de datos y conseguir tu ID de medición

Un **flujo de datos** es la conexión entre tu sitio web y tu propiedad. Tú creas la cuenda y la propiedad, nos envías su ID de medición y nosotros hacemos el resto.

1. En Google Analytics, abre **Administrador**.
2. En **Recogida y modificación de datos** (**Recopilación y modificación de datos**), haz clic en **Flujos de datos**.
3. Haz clic en **Añadir flujo** (**Agregar flujo**) y elige **Web**.
4. Escribe la dirección de tu sitio web (por ejemplo, `tusitioweb.com`) y un nombre para el flujo, como "Sitio web de Mi Negocio". Deja activada la **medición mejorada**: Google lo recomienda.
5. Haz clic en **Crear flujo**.
6. Abre el flujo (haz clic en su nombre en la lista si no está abierto). En **Detalles del flujo**, copia el **ID de medición**, un código que empieza con "G-".
7. Envíanoslo por correo a [n2shader@gmail.com](mailto:n2shader@gmail.com).

![el formulario para configurar un flujo web (dirección del sitio, nombre del flujo, medición mejorada)](/todo-image.png)

![los detalles del flujo web, con el ID de medición que empieza con G-](/todo-image.png)

Cuando esté funcionando, verás a tus visitantes en el informe **En tiempo real** en unos 30 minutos. El resto de informes puede tardar entre 24 y 48 horas en mostrar datos la primera vez.

![el informe En tiempo real con visitantes en el sitio](/todo-image.png)

## Alternativas sin aviso de cookies

Si no quieres un aviso de cookies en tu sitio web, puedes investigar una de estas alternativas:

- [Plausible](https://plausible.io)
- [Umami](https://umami.is)
- [Fathom](https://usefathom.com)
- [Simple Analytics](https://www.simpleanalytics.com)
- [Matomo](https://matomo.org)
- [PostHog](https://posthog.com)
- [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/)
