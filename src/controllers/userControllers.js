import User from '../models/User.js';
import { NotFoundError, BusinessError } from '../middlewares/errorHandler.js';
import { Op } from 'sequelize';

//Obtener todos los usuarios

export const getAllUsersService = async () => {
    const users = await User.findAll({
        where: { isActive: true }
        // El defaultScope ya excluye el password
    });
    return {
        count: users.length,
        users: users
    };
};


//Obtener usuarios por ID

export const getUserByIdService = async (id) => {
    const user = await User.findByPk(id);

    if (!user || !user.isActive) {
        throw new NotFoundError('Usuario', id);
    }
    return user;
};


//Crear usuarios nuevos

export const createUserService = async (userData) => {
    const { name, email, password, role = 'user' } = userData;

    //Verificar si ya existe el usuario con ese email
    const existingUser = await User.findOne({
        where: {
            email: email.toLowerCase()
        }
    });

    if (existingUser) {
        throw new BusinessError('Ya existe un usuario con ese email', 409);
    }

    const newUser = await User.create({
        name,
        email: email.toLowerCase(),
        password, // La contraseña debe venir hasheada
        role,
        isActive: true
    });

    // Sequelize con defaultScope ya excluye password
    return newUser;
}


//Actualizar usuario

export const updateUserService = async (id, updateData) => {
    const user = await User.findByPk(id);

    if (!user || !user.isActive) {
        throw new NotFoundError('Usuario', id);
    }

    //Si actualiza el mail verifica que no exista
    if (updateData.email) {
        const existingUser = await User.findOne({
            where: {
                email: updateData.email.toLowerCase(),
                id: {
                    [Op.ne]: id
                }
            }
        });
        if (existingUser) {
            throw new BusinessError('Ya existe otro usuario con ese email', 409);
        }
    }

    await user.update(updateData);
    return user;
};

//ELIMINAR USUARIO (Soft Delete)

export const deleteUserService = async (id) => {
    const user = await User.findByPk(id);

    if (!user || !user.isActive) {
        throw new NotFoundError('Usuario', id);
    }

    //No se pueden eliminar roles de administradores
    if (user.role === 'admin') {
        throw new BusinessError('No se puede eliminar un usuario con el rol de Administrador', 403);
    }

    // Soft delete: marcamos como inactivo
    await user.update({ isActive: false });
    return user;
}
