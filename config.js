// Configuración general de la agenda. Edita aquí nombre, WhatsApp y horario.
window.AGENDA_CONFIG = {
  nombreNegocio: "Mara Beauty",
  instagram: "marabeauty.cl",
  whatsapp: "56949296783",            // número que recibe las solicitudes (sin + ni espacios)
  horaInicio: "08:00",                // primera hora en que se puede empezar
  horaFin: "21:00",                   // la cita debe terminar a esta hora o antes
  duraciones: { clase: 160, social: 80, prueba: 80, novia: 80, novia_extra: 80 },  // minutos (cambiar también en la base de datos)
  pasoMin: 80,                        // cada cuánto se ofrecen horas de inicio (desde horaInicio)
  diasAdelante: 365,                  // hasta cuántos días en el futuro se puede reservar
  // Abono de reserva que se pide al aprobar una hora
  abonoPorPersona: 20000,
  precios: { clase: 150000, social: 80000, grupalPorPersona: 70000, novia: 240000, pestanas: 10000 },
  minGrupo: 2, maxGrupo: 10,
  fondo: 1,                           // fondo animado: 0 = ninguno, 1 = pinceladas, 2 = brillos, 3 = manchas
  datosTransferencia: [
    "Francisca Belén Gajardo Airola",
    "RUT: 18.719.714-7",
    "Mercado Pago · Cuenta Vista",
    "N° de cuenta: 1014743495",
    "Correo: frangajardoairola@gmail.com"
  ],
  supabaseUrl: "https://zbssvoovjcxipxsizjwl.supabase.co",
  supabaseKey: "sb_publishable_TYRz1DhmJuHXjFQJlv_Yog_JarxcqAI"  // clave pública (segura para el navegador)
};
