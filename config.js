// Configuración general de la agenda. Edita aquí nombre, WhatsApp y horario.
window.AGENDA_CONFIG = {
  nombreNegocio: "Mara Beauty",
  instagram: "marabeauty.cl",
  whatsapp: "56949296783",            // número que recibe las solicitudes (sin + ni espacios)
  horaInicio: "08:00",                // primera hora en que se puede empezar
  horaFin: "21:00",                   // la cita debe terminar a esta hora o antes
  duracionMin: 90,                    // duración de cada servicio, en minutos
  pasoMin: 30,                        // cada cuánto se ofrecen horas de inicio
  diasAdelante: 365,                  // hasta cuántos días en el futuro se puede reservar
  supabaseUrl: "https://zbssvoovjcxipxsizjwl.supabase.co",
  supabaseKey: "sb_publishable_TYRz1DhmJuHXjFQJlv_Yog_JarxcqAI"  // clave pública (segura para el navegador)
};
