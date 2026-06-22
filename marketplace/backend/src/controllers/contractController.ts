import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// GET /api/contracts
export const getMyContracts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // If client, fetch contracts where project.clientId === userId
    // If freelancer, fetch contracts where bid.freelancerId === userId
    const contracts = await prisma.contract.findMany({
      where: role === 'CLIENT' 
        ? { project: { clientId: userId } }
        : { bid: { freelancerId: userId } },
      include: {
        project: { select: { id: true, title: true, status: true, client: { select: { id: true, name: true } } } },
        bid: { select: { amount: true, freelancer: { select: { id: true, name: true } } } },
        milestones: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(contracts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/contracts/:id
export const getContractById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const contractId = req.params.id as string;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        project: { include: { client: { select: { id: true, name: true, email: true } } } },
        bid: { include: { freelancer: { select: { id: true, name: true, email: true } } } },
        milestones: { orderBy: { createdAt: 'asc' } },
        payments: true,
      },
    });

    if (!contract) {
      res.status(404).json({ error: 'Contract not found' });
      return;
    }

    // Check authorization: must be the client or the freelancer
    if (contract.project.clientId !== userId && contract.bid.freelancerId !== userId && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    res.status(200).json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
