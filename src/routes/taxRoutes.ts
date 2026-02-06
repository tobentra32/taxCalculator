import { Router } from 'express';
import { TaxController } from '../controllers/taxController';

const router = Router();

// Health check
router.get('/health', TaxController.healthCheck);

// Tax calculation endpoints
router.post('/calculate-tax', TaxController.calculateTax);
router.post('/calculate-old-tax', TaxController.calculateOldTax);
router.post('/calculate-new-tax', TaxController.calculateNewTax);
router.post('/calculate-batch', TaxController.calculateBatch);

export default router;