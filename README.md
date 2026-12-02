# sst-landing

Landing page de **Resguardo**, el Sistema de Gestión de Seguridad y Salud en el Trabajo de
SST Solutions. Es el sitio público que presenta el producto a quien todavía no es cliente; el
panel de gestión vive en [`sst-web`](https://github.com/sst-peru/sst-web) y el API en
[`sst-api`](https://github.com/sst-peru/sst-api).

## Tecnología

HTML5, CSS3 y JavaScript sin dependencias ni paso de compilación, como pide el enunciado del
curso para la landing page. Se publica tal cual en cualquier hosting estático.

| Archivo | Contenido |
|---|---|
| `index.html` | Página principal: los nueve bloques definidos en la sección 4.3.1 del informe |
| `terms.html` | Términos y condiciones del servicio, enlazados desde el pie de página |
| `assets/css/styles.css` | Estilos con los tokens de la guía de estilo (sección 4.1 del informe) |
| `assets/js/i18n.js` | Textos en inglés (`en-US`) y español latinoamericano (`es-419`) |
| `assets/js/main.js` | Idioma, enlaces a la aplicación y barra de navegación adaptable |

## Configuración

Los enlaces a la aplicación web, el correo de contacto y los videos se configuran en el objeto
`CONFIG` al inicio de `assets/js/main.js`. Un valor vacío oculta el elemento que depende de él,
para que la página nunca muestre un enlace que no lleva a ninguna parte.

## Ejecutar en local

Cualquier servidor estático sirve, por ejemplo:

```bash
python -m http.server 8080
```

y abrir `http://localhost:8080`.

## Convenciones

GitFlow (`main` para lo publicado, `develop` para el trabajo en curso) y Conventional Commits,
validados por el hook `commit-msg`. Para activarlo una vez después de clonar:

```bash
git config core.hooksPath .githooks
```
