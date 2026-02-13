import { Router } from 'express';
import { TaxController } from '../controllers/taxController';

const router = Router();

// Tax calculation endpoints
router.post('/calculate-tax', TaxController.calculateTax);



export default router;