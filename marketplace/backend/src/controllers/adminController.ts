import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const totalUsers = await prisma.user.count();
    const totalProjects = await prisma.project.count();
    const activeContracts = await prisma.contract.count({
      where: { status: 'ACTIVE' }
    });

    res.status(200).json({
      totalUsers,
      totalProjects,
      activeContracts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
