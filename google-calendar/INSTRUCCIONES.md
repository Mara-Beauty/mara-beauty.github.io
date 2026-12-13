# Conectar la agenda con Google Calendar

Se hace **una sola vez**, desde un computador, con la cuenta de Google de la maquilladora. Toma unos 5 minutos.

**¿Actualizar el código?** Abre el proyecto en script.google.com, reemplaza todo el código por el nuevo, guarda y listo (no hay que volver a ejecutar nada).

1. Entra a <https://script.google.com> con la cuenta de Google donde está su calendario.
2. Haz clic en **Nuevo proyecto**. Arriba a la izquierda cámbiale el nombre a `Agenda maquillaje`.
3. Borra todo lo que aparece en el editor y pega el contenido completo de [`Codigo.gs`](Codigo.gs).
4. En la línea `const CLAVE_SYNC = '...'` reemplaza `PEGAR_AQUI_LA_CLAVE_DE_SINCRONIZACION` por la clave de sincronización (te la entregamos por separado; no la publiques).
5. Haz clic en el ícono de engranaje (**Configuración del proyecto**) y en **Zona horaria** elige `(GMT-03:00) Santiago`. Vuelve al editor (ícono `< >`).
6. Guarda (ícono de disquete o Ctrl+S).
7. Arriba, en el selector de funciones, elige **activarSincronizacion** y presiona **Ejecutar**.
8. Google pedirá permisos: **Revisar permisos** → elige la cuenta → si aparece "Google no verificó esta app", haz clic en **Configuración avanzada** → **Ir a Agenda maquillaje (no seguro)** → **Permitir**. (Es normal: el script es tuyo y solo accede a tu calendario.)

Listo. Desde ahora, cada 10 minutos:

- Las reservas **aprobadas** aparecen en Google Calendar con 💄, el nombre y WhatsApp de la clienta.
- Si una reserva se rechaza o cancela, su evento se borra.
- Cualquier otro evento que ella anote en su Google Calendar **cierra esas horas** en la página de reservas (los eventos de día completo cierran el día entero).
- Los eventos marcados como **"Disponible"** en Google Calendar (en el evento: "Mostrarme como" → Disponible) **no** cierran horas. Úsalo para cosas que se pueden mover, como el supermercado.

Para revisar que funciona: en script.google.com, menú **Ejecuciones**, deberían aparecer ejecuciones de `sincronizar` cada 10 minutos.
