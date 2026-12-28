const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getJwtSecret } = require('../utils/jwtSecret');
const { httpError, toHttpException } = require('../utils/http');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1h' }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

class AuthController {
  async login(body) {
    try {
      const { email, password } = body || {};
      if (!email || !password) {
        throw httpError(400, 'E-mail e senha são obrigatórios');
      }

      const user = await User.findOne({ email: String(email).trim().toLowerCase() });
      if (!user) {
        throw httpError(401, 'Credenciais inválidas');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw httpError(401, 'Credenciais inválidas');
      }

      return {
        token: signToken(user),
        user: publicUser(user),
      };
    } catch (error) {
      if (error && error.message === 'JWT_SECRET não configurado') {
        throw httpError(500, error.message);
      }
      throw toHttpException(error, 'Erro interno do servidor');
    }
  }

  async register(body) {
    try {
      const { name, email, password, role } = body || {};
      if (!name || !email || !password) {
        throw httpError(400, 'Nome, e-mail e senha são obrigatórios');
      }
      if (String(password).length < 6) {
        throw httpError(400, 'Senha precisa ter ao menos 6 caracteres');
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        throw httpError(400, 'E-mail já cadastrado');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const user = new User({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: role || 'funcionario',
      });
      await user.save();

      return {
        token: signToken(user),
        user: publicUser(user),
      };
    } catch (error) {
      if (error && error.message === 'JWT_SECRET não configurado') {
        throw httpError(500, error.message);
      }
      throw toHttpException(error, 'Erro interno do servidor');
    }
  }
}

module.exports = AuthController;
