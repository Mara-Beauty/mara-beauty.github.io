# Agenda de maquillaje

Página para que las clientas soliciten horas y la maquilladora las apruebe.

- `index.html`: página pública de reservas (link para la bio de Instagram).
- `admin.html`: panel privado (con clave) para aprobar/rechazar solicitudes y abrir o cerrar fechas.
- `novia.html?t=...`: página privada de cada novia para agregar o quitar horas el día de su matrimonio.
- `google-calendar/`: script de sincronización con Google Calendar e instrucciones.
- `config.js`: nombre del negocio, número de WhatsApp y horario.

Datos en Supabase (proyecto `agenda-maquillaje`). Todo el acceso pasa por funciones de la base de datos; las tablas no son accesibles directamente desde el navegador.
