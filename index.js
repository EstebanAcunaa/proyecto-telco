import app from './src/app.js';
import { connectDB } from './src/config/database.js';
import './src/models/index.js'; // Importar modelos y asociaciones
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3001;

//CONECTAR CON LA BASE ANTES DE INICIAR EL SERVIDOR

const startServer = async () => {
  try {

    await connectDB();
    app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();

