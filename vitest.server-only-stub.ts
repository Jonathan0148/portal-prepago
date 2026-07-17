// Bajo Next.js, "server-only" resuelve a un modulo vacio via la condicion de exports
// "react-server" cuando el codigo realmente corre en el servidor (y lanza un error si un
// Client Component lo importa por error). Vitest no aplica esa condicion de resolucion, así que
// se alias a este stub vacio (ver vitest.config.ts) para poder probar los modulos server-only
// bajo Node sin heredar el throw incondicional del paquete real.
export {};
