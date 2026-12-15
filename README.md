# Costa Brava Sailing & Despedidas — MAX 6.0 · Núria Concierge

> **BlueSails Fleet OS:** [https://bluesails-phone.vercel.app](https://bluesails-phone.vercel.app) — menú de todas las webs de la flota · **Web:** https://costa-brava-refit-catamaran.vercel.app y https://costa-brava-refit-despedidas.vercel.app · **Repositorio:** belentani7/costa-brava-refit · © 2026 Todos los derechos reservados (UNLICENSED, sin licencia libre)

Dos candidatas comerciales independientes para Lloret de Mar. Se conserva el laboratorio React del ZIP original, fuera de los builds públicos.

## Abrir y presentar
Descomprime el ZIP y abre `index.html`. Selecciona la marca. Las dos webs contienen 134 documentos HTML en total (11 idiomas por marca y dos entradas raíz), diseño editorial distinto, recursos WebP, visor esquemático de cubierta, galerías, mapa de embarques orientativos y consultas de grupo imprimibles. Las imágenes son generadas e identificadas como ilustrativas.

## Desarrollo
Node 22. `npm run dev` sirve la previsualización local; `npm test` comprueba referencias, sintaxis y validación del proveedor; `npm run build` genera `dist/catamaran` y `dist/despedidas`. Sin instalar dependencias para las candidatas comerciales. No desplegar `lab-react/`.

## Reservas
`apps/<marca>/booking-config.json` contiene el proveedor activo y los candidatos. Se conserva el enlace a las páginas del operador; FareHarbor y el nuevo proveedor permanecen desactivados hasta recibir URLs oficiales y autorización. Tras editar la configuración: `npm run configure -- catamaran operator` o `npm run configure -- despedidas operator`; repetir con el identificador del proveedor aprobado y ejecutar pruebas/build. No se almacenan datos de consulta ni se procesan pagos. Las consultas no son reservas confirmadas.

## WordPress
`integrations/wordpress/costa-brava-booking/` contiene un plugin autónomo de enlaces por servicio con administración restringida a usuarios con manage_options. Véase `docs/ENTREGA-LLUIS.md`. No es una migración del sitio WordPress existente ni un CMS completo.

## Evidencia y publicación
`docs/STATIC-TESTS-V5.txt`, `docs/PHP-V5.txt` y `docs/BROWSER-INLINE-V5.json` documentan las comprobaciones actuales. `docs/BROWSER-V5.json` conserva los intentos de navegación bloqueados. Los resultados V4 están archivados como históricos. Se probaron las portadas españolas de ambas marcas en 320, 390, 768 y 1440 px, con recursos embebidos para el entorno de pruebas; no navegación real, rendimiento de red ni pagos. La compilación de React, la instalación de Superpowers/Impeccable, las traducciones revisadas por profesionales y el hosting definitivo siguen pendientes. Noindex se conserva deliberadamente (no es control de acceso). No hay cambios en producción ni costes nuevos.

## Núria — agente conversacional local V6
El widget de chat está incluido en las 132 páginas localizadas de ambas marcas. Funciona sin API, sin dependencias y sin enviar conversaciones al servidor. Es un motor de recuperación de intenciones con normalización Unicode, similitud de palabras y distancia de edición (incluida transposición), detección de idioma y estado temporal de grupo/fecha. No es un LLM ni una persona. No dispone de calendario en directo, no emite reservas, no cobra ni transfiere chats. Usa el enlace del operador configurado en la página.

- 11 idiomas: es, ca, en, fr, de, it, pt, nl, pl, cs, ru.
- 22 intenciones por idioma, 827 frases base y 18.080 variantes sintéticas etiquetadas.
- `concierge/corpus.txt`: preguntas y respuestas editables; `ui.json`: interfaz y seguimientos localizados.
- `concierge/scenarios.jsonl`: ejemplos sintéticos para futura evaluación/adaptación; NO son conversaciones reales ni prueba de fine-tuning.
- `python concierge/generate.py && python concierge/install.py && npm run build`: regeneración tras editar el conocimiento. No modificar a mano las copias de assets.
- `npm run test:chat`: reproduce la evaluación sintética; `python concierge/browser-test.py` requiere Playwright, bs4 y Chromium.
- 1.787/2.009 variantes evaluadas correctamente (88,95 %); 201 aclaraciones y 21 clasificaciones incorrectas. Las variantes proceden de frases conocidas por el motor; no equivalen a precisión con turistas reales. Las 22 pruebas de widget en portadas han pasado mediante HTML con recursos locales embebidos, sin red ni compra real.

Antes de publicar: revisar traducciones, casos ambiguos y contenido comercial con Lluís. No introducir información personal, credenciales ni datos de pago en el corpus. Las tarifas, capacidad, menús y condiciones no se inventan; derivar al operador cuando no estén verificadas. No se ha entrenado un modelo neuronal ni conectado una API de IA. Los informes V5 se conservan como históricos.

## Licencia

Todos los derechos reservados © 2026 Pedro Belentani. No se concede ninguna licencia de código abierto: copiar, modificar, distribuir o usar comercialmente esta obra requiere permiso previo por escrito, salvo lo exigido por ley. Los componentes de terceros conservan sus licencias y las licencias concedidas anteriormente no se ven afectadas. Ver `LICENSE`.


## 🌌 Módulo Integrado BELENTANI MAX+ (Tutor IA, Voz Humana y Terminal Win)
- **Tutor IA Adaptativo**: Asistencia pedagógica y técnica integrada.
- **Voz Humana de Artista**: Síntesis de voz con perfil Belentani (andrógino sutil, close-mic, -14 LUFS).
- **Terminal Windows 11 Simulada**: Interfaz de comandos interactiva integrada.
