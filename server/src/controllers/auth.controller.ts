import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApiError } from '../lib/api-error';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret';

const generateTokens = (user: { id: string; email: string; role: string; name: string }) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, college, department, year } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      sendApiError(res, 400, 'EMAIL_ALREADY_REGISTERED', 'Email already registered');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verifyToken = uuidv4();

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        college,
        department,
        year: year ? parseInt(year) : undefined,
        verifyToken,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        college: true,
        department: true,
        year: true,
        isVerified: true,
        createdAt: true,
      },
    });

    const tokens = generateTokens({ id: user.id, email: user.email, role: user.role, name: user.name });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    res.status(201).json({
      message: 'Registration successful',
      user,
      ...tokens,
    });
  } catch (error) {
    console.error('Register error:', error);
    sendApiError(res, 500, 'REGISTRATION_FAILED', 'Registration failed');
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      sendApiError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      sendApiError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      return;
    }

    const tokens = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: tokens.refreshToken,
        isOnline: true,
        lastSeen: new Date(),
      },
    });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        college: user.college,
        department: user.department,
        year: user.year,
        isVerified: user.isVerified,
        bio: user.bio,
        phone: user.phone,
      },
      ...tokens,
    });
  } catch (error) {
    console.error('Login error:', error);
    sendApiError(res, 500, 'LOGIN_FAILED', 'Login failed');
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      sendApiError(res, 401, 'REFRESH_TOKEN_REQUIRED', 'Refresh token required');
      return;
    }

    const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as { id: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, name: true, refreshToken: true },
    });

    if (!user || user.refreshToken !== token) {
      sendApiError(res, 401, 'INVALID_REFRESH_TOKEN', 'Invalid refresh token');
      return;
    }

    const tokens = generateTokens({ id: user.id, email: user.email, role: user.role, name: user.name });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    res.json(tokens);
  } catch {
    sendApiError(res, 401, 'INVALID_REFRESH_TOKEN', 'Invalid refresh token');
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.json({ message: 'If the email exists, a reset link will be sent' });
      return;
    }

    const resetToken = uuidv4();
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    // In production, send email with reset link
    // await sendResetEmail(user.email, resetToken);

    res.json({
      message: 'If the email exists, a reset link will be sent',
      // Dev only - remove in production
      ...(process.env.NODE_ENV === 'development' && { resetToken }),
    });
  } catch (error) {
    sendApiError(res, 500, 'PASSWORD_RESET_REQUEST_FAILED', 'Failed to process request');
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, password } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      sendApiError(res, 400, 'INVALID_RESET_TOKEN', 'Invalid or expired reset token');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    res.json({ message: 'Password reset successful' });
  } catch {
    sendApiError(res, 500, 'PASSWORD_RESET_FAILED', 'Password reset failed');
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = String(req.params.token);

    const user = await prisma.user.findFirst({
      where: { verifyToken: token },
    });

    if (!user) {
      sendApiError(res, 400, 'INVALID_VERIFICATION_TOKEN', 'Invalid verification token');
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, verifyToken: null },
    });

    res.json({ message: 'Email verified successfully' });
  } catch {
    sendApiError(res, 500, 'VERIFICATION_FAILED', 'Verification failed');
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        bio: true,
        phone: true,
        college: true,
        department: true,
        year: true,
        isVerified: true,
        createdAt: true,
      },
    });

    if (!user) {
      sendApiError(res, 404, 'USER_NOT_FOUND', 'User not found');
      return;
    }

    res.json(user);
  } catch {
    sendApiError(res, 500, 'USER_FETCH_FAILED', 'Failed to fetch user');
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.id) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { refreshToken: null, isOnline: false, lastSeen: new Date() },
      });
    }
    res.json({ message: 'Logged out successfully' });
  } catch {
    sendApiError(res, 500, 'LOGOUT_FAILED', 'Logout failed');
  }
};
