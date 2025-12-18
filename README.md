# PumpFit Web App

Sistema de administración para gimnasio PumpFit.

## Requisitos
- Node.js (v18 o superior)
- npm

## Instalación

1. Abrir una terminal en esta carpeta.
2. Instalar dependencias:
   ```bash
   npm install
   ```

## Ejecución

1. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
2. Abrir [http://localhost:3000](http://localhost:3000) en tu navegador.

## Características

- **Dashboard**: Vista general de clientes activos e ingresos del día.
- **Registro**: Formulario para inscribir nuevos clientes con planes (Estudiante, General, Pareja).
- **Asistencia**: Buscador de clientes y registro de entrada diaria. Valida si ya ingresó hoy.
- **Persistencia**: Los datos se guardan el navegador (LocalStorage), por lo que si cierras la pestaña no se pierden, pero si cambias de navegador sí.
