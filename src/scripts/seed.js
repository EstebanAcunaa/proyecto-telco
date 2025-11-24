import dotenv from 'dotenv';
import Product from "../models/Product.js";
import User from "../models/User.js";
import { connectDB } from "../config/database.js";
import { database } from "../database/db.js";
import '../models/index.js'; // Importar asociaciones

dotenv.config();

//USAR DATOS YA EXISTENTES CREADOS EN DB.JS

const products = database.products.map(product => {
    const { id, ...productWithoutId } = product;

    return {
        ...productWithoutId,
        description: '',
        image: `https://via.placeholder.com/300x300?text=${encodeURIComponent(product.name)}`,
        isActive: true
    };
});

const users = database.users.map(user => {
    const { id, password, ...userWithoutIdAndPassword } = user;

    return {
        ...userWithoutIdAndPassword,
        password,
        isActive: true
    };
});

const seedDatabase = async () => {
    try {
        console.log('Iniciando seed de base de datos PostgreSQL');

        await connectDB();

        // ======== LIMPIAR BASE DE DATOS (PostgreSQL)
        console.log('Limpiando base de datos...');

        // Eliminar todos los registros
        await User.destroy({ where: {}, truncate: true, cascade: true });
        await Product.destroy({ where: {}, truncate: true, cascade: true });

        console.log('✅ Base de datos limpia');

        // ======= CREAR USUARIOS
        console.log('\nCreando usuarios...');

        // Contraseñas ya hasheadas en db.js
        const createdUsers = await User.bulkCreate(users);
        console.log(`✅ ${createdUsers.length} usuarios creados\n`);

        //  Mostrar usuarios creados
        createdUsers.forEach(user => {
            console.log(`   📧 ${user.email} - ${user.role} (ID: ${user.id})`);
        });

        //========= CREAR PRODUCTOS
        console.log(`\n🛍️  Creando productos...`);
        const createdProducts = await Product.bulkCreate(products);
        console.log(`✅ ${createdProducts.length} productos creados\n`);

        // Mostrar productos creados
        createdProducts.forEach(product => {
            console.log(`   🏷️  ${product.name} - $${product.price} (ID: ${product.id})`);
        });

        console.log('\n✅ ¡Seed completado exitosamente!');
        console.log('\n📊 RESUMEN:');
        console.log(`   Usuarios: ${createdUsers.length}`);
        console.log(`   Productos: ${createdProducts.length}`);
        console.log('\n🔑 CREDENCIALES DE PRUEBA:');
        console.log('   Email: juan@example.com / Contraseña: password123');
        console.log('   Email: maria@example.com / Contraseña: password123');
        console.log('   Email: carlos@example.com / Contraseña: password123');

        process.exit(0);
    } catch (error) {
        console.error(`❌ Error en la seed`, error);
        process.exit(1);
    }
};

seedDatabase();
