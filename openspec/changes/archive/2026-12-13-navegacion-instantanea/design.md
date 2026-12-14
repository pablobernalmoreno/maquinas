# Design

## Context

Ver proposal.md, sección Why. `exigirSesion()` en `src/lib/supabase/server.js` lee cookies y llama `await io()`: siempre se resuelve durante la petición, nunca en el shell estático. Las cuatro páginas la llaman al principio de su componente `default`.

## Goals / Non-Goals

**Goals:**
- Que la navegación entre las cuatro pantallas pase la validación de navegación instantánea de `next dev`.

**Non-Goals:**
- Cachear datos de Supabase (`"use cache"` o `"use cache: private"`). Los datos cambian con cada registro y la sesión depende de la hora.
- Cambiar el layout, el proxy o `exigirSesion()`.

## Decisions

- **`<Suspense>` en cada página, no `export const instant = false`.** `instant = false` solo quita el aviso y la navegación sigue esperando al servidor. Con `<Suspense>`, la página nueva aparece enseguida.
- **Estructura de cada página:** el `default` deja de ser `async`. Muestra el `<h1>` (fijo) y un `<Suspense fallback={<p>Cargando…</p>}>` con un componente `async` que hace todo lo de hoy, menos el `<h1>`. `searchParams` se pasa como promesa al componente interno, igual que en la guía de instant navigation.
- **El formulario de fecha, mes o rango queda dentro del `<Suspense>`.** Su valor por defecto depende de `searchParams` y de la fecha actual, así que no puede ir en el shell.
- **`SinAcceso` aparece debajo del título**, ya no en su lugar. Es aceptable porque el mensaje sigue siendo el mismo.

## Risks / Trade-offs

- [`redirect("/login")` ocurre dentro del `<Suspense>`, después de enviar el shell] → El proxy ya manda al login a quien no tiene sesión antes de renderizar. Además, Next convierte un redirect en streaming en una redirección del lado del cliente.
- [Un "Cargando…" breve en cada navegación] → Es el comportamiento buscado: hoy la pantalla anterior se queda quieta sin ninguna señal.
