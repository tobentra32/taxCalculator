import { Router } from 'express';
import { TaxController } from '../controllers/taxController';

const router = Router();

// Tax calculation endpoints
router.post('/calculate-tax', TaxController.calculateTax);
router.post('/calculate-old-tax', TaxController.calculateOldTax);
router.post('/calculate-new-tax', TaxController.calculateNewTax);


export default router;