import { Sequelize } from 'sequelize';

// Crear instancia de Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME || 'telco_ecommerce',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Función para conectar a la base de datos
export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL conectado exitosamente');
    console.log(`📊 Base de datos: ${process.env.DB_NAME || 'telco_ecommerce'}`);
    console.log(`🖥️  Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}`);

    // Sincronizar modelos (solo en desarrollo)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      console.log('📋 Modelos sincronizados con la base de datos');
    }
  } catch (error) {
    console.error('❌ Error al conectar a PostgreSQL:', error.message);
    console.error('Detalles del error:', error);
    process.exit(1);
  }
};

// Función para sincronizar tablas (útil para desarrollo/testing)
export const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    console.log('✅ Base de datos sincronizada');
  } catch (error) {
    console.error('❌ Error al sincronizar la base de datos:', error);
    throw error;
  }
};

// Cerrar conexión
export const closeDB = async () => {
  try {
    await sequelize.close();
    console.log('PostgreSQL desconectado');
  } catch (error) {
    console.error('Error al cerrar la conexión:', error);
  }
};

// Eventos de conexión
sequelize.beforeConnect((config) => {
  console.log('🔄 Intentando conectar a PostgreSQL...');
});

export default sequelize;
