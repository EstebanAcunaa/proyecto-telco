import Product from '../models/Product.js';
import { NotFoundError, BusinessError } from '../middlewares/errorHandler.js';
import { Op } from 'sequelize';

//===== OBTENGO TODOS LOS PRODUCTOS

export const getAllProductsService = async () => {
    const products = await Product.findAll({
        where: { isActive: true }
    });
    return {
        count: products.length,
        products: products,
    };
};


// ========== OBTENER PRODUCTOS POR ID

export const getProductByIdService = async (id) => {
    const product = await Product.findByPk(id);

    if (!product || !product.isActive) {
        throw new NotFoundError('Producto', id);
    }
    return product;
};

//======================== OBTENER PRODUCTOS POR CATEGORIA

export const getProductsByCategoryService = async (category) => {
    const validCategories = ['zapatillas', 'ropa', 'perfumes'];
    if (!validCategories.includes(category.toLowerCase())) {
        throw new BusinessError('Categoria invalida. Debe ser zapatilla, perfume o ropa', 400);
    }
    const products = await Product.findAll({
        where: {
            category: category.toLowerCase(),
            isActive: true
        }
    });
    return {
        count: products.length,
        category,
        products
    };
};


//==================== OBTENER PRODUCTOS POR MARCA

export const getProductsByBrandService = async (brand) => {
    const products = await Product.findAll({
        where: {
            brand: {
                [Op.iLike]: brand // Case-insensitive en PostgreSQL
            },
            isActive: true
        }
    });
    return {
        count: products.length,
        brand,
        products
    };
};

//==================== OBTENER PRODUCTOS POR GENERO

export const getProductsByGenderService = async (gender) => {
    const validGenders = ['hombre', 'mujer', 'unisex'];
    if (!validGenders.includes(gender.toLowerCase())) {
        throw new BusinessError('Genero invalido. Debe ser: hombre, mujer o unisex', 400);
    }
    const products = await Product.findAll({
        where: {
            gender: gender.toLowerCase(),
            isActive: true
        }
    });
    return {
        count: products.length,
        gender,
        products
    };
};


// ========== CREAR UN NUEVO PRODUCTO ==========
export const createProductService = async (productData) => {
    const { name, category, price, stock, brand, description, image } = productData;

    // Verificar si ya existe un producto con el mismo nombre (case-insensitive)
    const existingProduct = await Product.findOne({
        where: {
            name: {
                [Op.iLike]: name
            }
        }
    });

    if (existingProduct) {
        throw new BusinessError('Ya existe un producto con ese nombre', 409);
    }

    const newProduct = await Product.create({
        name,
        category,
        price,
        stock,
        brand: brand || '',
        description: description || '',
        image: image || '',
        isActive: true
    });

    return newProduct;
};

// ========== ACTUALIZAR UN PRODUCTO ==========
export const updateProductService = async (id, updateData) => {
    const product = await Product.findByPk(id);

    if (!product || !product.isActive) {
        throw new NotFoundError('Producto', id);
    }

    // Si se actualiza el nombre, verificar que no exista
    if (updateData.name) {
        const existingProduct = await Product.findOne({
            where: {
                name: {
                    [Op.iLike]: updateData.name
                },
                id: {
                    [Op.ne]: id
                }
            }
        });

        if (existingProduct) {
            throw new BusinessError('Ya existe otro producto con ese nombre', 409);
        }
    }

    await product.update(updateData);
    return product;
};

// ========== ELIMINAR UN PRODUCTO (Soft Delete) ==========
export const deleteProductService = async (id) => {
    const product = await Product.findByPk(id);

    if (!product || !product.isActive) {
        throw new NotFoundError('Producto', id);
    }

    // Soft delete: marcamos como inactivo en lugar de eliminar
    await product.update({ isActive: false });
    return product;
};
