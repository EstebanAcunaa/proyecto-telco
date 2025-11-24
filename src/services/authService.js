import bcrypt from "bcryptjs";
import User from '../models/User.js';
import { generateToken } from "../utils/jwt.js";
import { BusinessError, NotFoundError } from '../middlewares/errorHandler.js';

//Registro de usuario

export const registerService = async (userData) => {
    const { name, email, password, role = 'user' } = userData;

    //verificar si el mail ya existe
    const existingUser = await User.findOne({
        where: {
            email: email.toLowerCase()
        }
    });

    if (existingUser) {
        throw new BusinessError('El mail ya se encuentra registrado', 409);
    }

    //Hashear la pass
    const hashedPassword = await bcrypt.hash(password, 10);

    //Crear un nuevo usuario
    const newUser = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
        isActive: true
    });

    //Generar token
    const token = generateToken({
        id: newUser.id.toString(),
        email: newUser.email,
        role: newUser.role
    });

    //No devolver la pass (ya lo maneja el defaultScope)
    return {
        user: newUser,
        token
    };
};

//Login de usuario

export const loginService = async (credentials) => {
    const { email, password } = credentials;

    //buscar usuario por email (incluyendo password que normalmente está excluido)
    const user = await User.scope('withPassword').findOne({
        where: {
            email: email.toLowerCase(),
            isActive: true
        }
    });

    if (!user) {
        throw new NotFoundError('Usuario', email);
    }

    //Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new BusinessError('Contraseña incorrecta', 401);
    }

    //Generar token
    const token = generateToken({
        id: user.id.toString(),
        email: user.email,
        role: user.role
    });

    // Obtener usuario sin password para devolver
    const userWithoutPassword = await User.findByPk(user.id);

    return {
        user: userWithoutPassword,
        token
    };
};

//Obtener perfil

export const getProfileService = async (userId) => {
    const user = await User.findByPk(userId);

    if (!user || !user.isActive) {
        throw new NotFoundError('Usuario', userId);
    }

    return user;
};
