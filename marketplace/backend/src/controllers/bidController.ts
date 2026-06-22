import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// POST /api/projects/:id/bids
export const placeBid = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const freelancerId = req.user?.userId;
    const projectId = req.params.id as string;
    const { amount, deliveryDays, coverLetter } = req.body;

    if (!freelancerId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    // Check if bid already exists
    const existingBid = await prisma.bid.findFirst({
      where: { projectId, freelancerId },
    });

    if (existingBid) {
      res.status(400).json({ error: 'You have already placed a bid on this project' });
      return;
    }

    const bid = await prisma.bid.create({
      data: {
        projectId,
        freelancerId,
        amount: Number(amount),
        deliveryDays: Number(deliveryDays),
        coverLetter,
      },
    });

    res.status(201).json({ message: 'Bid placed successfully', bid });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/projects/:id/bids
export const getBidsForProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const clientId = req.user?.userId;
    const projectId = req.params.id as string;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    if (project.clientId !== clientId && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden: You can only view bids for your own projects' });
      return;
    }

    const bids = await prisma.bid.findMany({
      where: { projectId },
      include: {
        freelancer: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(bids);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// PUT /api/bids/:id/status
export const updateBidStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const clientId = req.user?.userId;
    const bidId = req.params.id as string;
    const { status } = req.body;

    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: { project: true },
    });

    if (!bid) {
      res.status(404).json({ error: 'Bid not found' });
      return;
    }

    if (bid.project.clientId !== clientId && req.user?.role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    if (!['ACCEPTED', 'REJECTED'].includes(status)) {
      res.status(400).json({ error: 'Invalid status. Must be ACCEPTED or REJECTED' });
      return;
    }

    if (status === 'ACCEPTED') {
      // Use transaction to update bid, project, and create contract & milestone
      const transaction = await prisma.$transaction(async (tx) => {
        const updatedBid = await tx.bid.update({
          where: { id: bidId },
          data: { status: 'ACCEPTED' },
        });

        await tx.project.update({
          where: { id: bid.projectId },
          data: { status: 'IN_PROGRESS' },
        });

        // Reject other pending bids
        await tx.bid.updateMany({
          where: { projectId: bid.projectId, id: { not: bidId }, status: 'PENDING' },
          data: { status: 'REJECTED' },
        });

        const contract = await tx.contract.create({
          data: {
            projectId: bid.projectId,
            bidId: bid.id,
            terms: `Contract for project: ${bid.project.title}. Bid amount: $${bid.amount}`,
          },
        });

        await tx.milestone.create({
          data: {
            contractId: contract.id,
            title: 'Project Completion',
            description: '100% of the bid amount upon successful delivery.',
            amount: bid.amount,
          },
        });

        return updatedBid;
      });

      res.status(200).json({ message: 'Bid accepted and contract created', bid: transaction });
    } else {
      const updatedBid = await prisma.bid.update({
        where: { id: bidId },
        data: { status },
      });
      res.status(200).json({ message: 'Bid status updated', bid: updatedBid });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
