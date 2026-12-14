# Umami: validación aislada, 14 de diciembre de 2026

No hay despliegue público. Prueba en Podman sin red externa ni puertos publicados, PostgreSQL 15 Alpine temporal en memoria. Solo datos ficticios. No replicar la autenticación de laboratorio en producción.

- Umami 3.5.1 (ghcr.io/umami-software/umami, digest 3a7d6bc4a873db874c0674fd38cddb2507d416dc7beccacd19e2d196d02222a0). Arranque oficial con secreto efímero y telemetría desactivada. Heartbeat 200.
- Ejecutar node scripts/test-umami-pilot.js para validar la selección sin red. Con --fixtures produce tres cuerpos JSON para POST individual a /api/send en una instancia aislada con dos sitios ficticios precreados con esos UUID.
- Tres HTTP 200 sin Set-Cookie. Consulta de website_event unida con website por website_id: dos registros para Certificación (vista con la única campaña autorizada y click_whatsapp sin parámetros) y una vista /control/ para el segundo sitio. Sin referrer ni email ficticio. Se verificó separación lógica por sitio, no aislamiento entre cuentas administrativas.
- Sin envío para rechazo, falta de decisión, GPC, DNT o ruta de inscripción. Es un ensayo del contrato, no una auditoría de navegador en producción. Los servidores pueden tratar IP y agente de usuario aunque no emitan cookies.

SiteGround muestra cero proyectos Node.js y anuncia uno en StartUp. Antes de ocupar el cupo, verificar coexistencia con WordPress, límites de memoria, versión de Node, compilación, PostgreSQL, copias, HTTPS, gestión de secretos y protección de administración antes de publicar. No reutilizar credenciales de WordPress. No activar dos recolectores para un mismo evento. Mantener el consentimiento y empezar solo con Certificación.
