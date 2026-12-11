# Entrega y paso a producción — Lluís
## Qué se entrega
Dos propuestas de refit independientes, centradas en Lloret. Catamaran: editorial mediterráneo claro; Despedidas: fiesta adulta y grupos. Sin banderas decorativas ni precios inventados. Ambas permiten preparar una consulta, revisar información de embarque y salir al operador. El visor de cubierta es una ilustración, no un plano real. No se hace pasar una consulta por una compra.

## Antes de publicar
1. Recibir acceso autorizado al hosting y confirmar titularidad de dominios. Trabajar en staging protegido con contraseña; noindex no es privacidad.
2. Inventariar PHP, WordPress, tema, plugins, dependencias, base de datos, URLs, formularios, SEO y reservas. Backup restaurable de archivos y base de datos; comprobar restauración. Elegir versión PHP soportada y compatible, actualizar en staging y probar antes de producción.
3. Solicitar fotos auténticas autorizadas, marcas, tarifas, horarios, capacidades, edades, condiciones meteorológicas, cancelaciones, accesibilidad y contactos definitivos. Revisar traducciones completas por idioma. Sustituir medios ilustrativos.
4. Solicitar al nuevo proveedor y a FareHarbor enlaces específicos por actividad, instrucciones de widget, dominios permitidos, idioma, datos tratados, entorno de pruebas y confirmación de reserva. No insertar scripts no verificados. El adaptador de enlaces actual puede activarse sin rehacer el frontend; widget y pagos requieren integración y pruebas aparte.
5. Instalar el ZIP del plugin de reservas únicamente en staging WordPress: Plugins > Añadir plugin > Subir plugin; activar y abrir Ajustes > Costa Brava Reservas. Introducir enlaces HTTPS autorizados. Insertar, por ejemplo, `[cb_booking service="catamaran_shared" label="Reservar"]`. Guardar y probar; un valor vacío desactiva el enlace. El plugin no gestiona disponibilidad ni pagos.
6. Revisar aviso legal, privacidad, cookies y textos de condiciones con el responsable. Confirmar no redirigir a menores hacia experiencias restringidas por edad. Si se desea tráfico cruzado desde El Racó de Patricia, utilizar únicamente un enlace apropiado al público y autorizado por ambos negocios.
7. Preparar redirecciones 301 con inventario real; revisar Search Console, sitemap, enlaces, cookies, seguridad, SEO, accesibilidad y pruebas de compra en sandbox. Autorizar publicación y preparar rollback. Solo entonces retirar noindex de HTML, robots.txt, PHP y cabeceras Apache de producción.

## Alcance económico
El importe de 150 €/web es orientativo y no ha sido confirmado aquí. Acordar por separado refit, actualización PHP/WP, integración de nuevo proveedor y mantenimiento si exceden el alcance. No se han contratado servicios ni modificado DNS.
