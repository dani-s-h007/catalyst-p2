import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

// PUT /api/milestones/:id/status
export const updateMilestoneStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const milestoneId = req.params.id as string;
    const { status } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const milestone = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      include: {
        contract: {
          include: {
            project: true,
            bid: true,
          }
        }
      }
    });

    if (!milestone) {
      res.status(404).json({ error: 'Milestone not found' });
      return;
    }

    const isClient = milestone.contract.project.clientId === userId;
    const isFreelancer = milestone.contract.bid.freelancerId === userId;

    if (!isClient && !isFreelancer && role !== 'ADMIN') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    // Freelancer can submit, Client can approve
    if (status === 'SUBMITTED' && !isFreelancer) {
      res.status(403).json({ error: 'Only freelancer can submit milestone' });
      return;
    }

    if (status === 'APPROVED' && !isClient) {
      res.status(403).json({ error: 'Only client can approve milestone' });
      return;
    }

    const updatedMilestone = await prisma.milestone.update({
      where: { id: milestoneId },
      data: { status },
    });

    res.status(200).json({ message: 'Milestone updated', milestone: updatedMilestone });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// POST /api/milestones/:id/pay
export const payMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const milestoneId = req.params.id as string;

    const milestone = await prisma.milestone.findUnique({
      where: { id: milestoneId },
      include: { contract: { include: { project: true } } }
    });

    if (!milestone) {
      res.status(404).json({ error: 'Milestone not found' });
      return;
    }

    if (milestone.contract.project.clientId !== userId) {
      res.status(403).json({ error: 'Only the client can pay for a milestone' });
      return;
    }

    if (milestone.status !== 'APPROVED') {
      res.status(400).json({ error: 'Milestone must be APPROVED before payment' });
      return;
    }

    // Mock payment by creating a Payment record and updating contract if all milestones paid
    const transaction = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          contractId: milestone.contractId,
          amount: milestone.amount,
          status: 'RELEASED',
          stripePaymentIntentId: `pi_mock_${Date.now()}`
        }
      });

      // Update milestone to some paid state or just rely on payments table?
      // For simplicity, let's just create the payment record. 
      // In a real app we might update milestone status to PAID, but our schema doesn't have PAID.
      
      return payment;
    });

    res.status(200).json({ message: 'Payment released successfully', payment: transaction });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
