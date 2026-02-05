import { Router } from 'express';
import { TaxController } from '../controllers/taxController';

const router = Router();

// Health check
router.get('/health', TaxController.healthCheck);

// Tax calculation endpoints
router.post('/calculate-tax', TaxController.calculateTax);
router.post('/calculate-current-tax', TaxController.calculateCurrentTax);
router.post('/calculate-proposed-tax', TaxController.calculateProposedTax);
router.post('/calculate-batch', TaxController.calculateBatch);

export default router;