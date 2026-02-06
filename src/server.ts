import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import taxRoutes from './routes/taxRoutes';
import { ApiResponse } from './types/taxTypes';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add a default route for testing
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Tax Calculator API',
    version: '1.0.0',
    endpoints: {
      calculate: 'POST /api/tax/calculate',
      calculateCurrent: 'POST /api/tax/calculate-old-tax',
      calculateProposed: 'POST /api/tax/calculate-new-tax',
      calculateBatch: 'POST /api/tax/calculate-batch'
    },
    example: {
      method: 'POST',
      url: '/api/tax/calculate',
      body: { "grossIncome": 5000000 }
    }
  });
});

// Routes
app.use('/api/tax', taxRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  const response: ApiResponse<never> = {
    success: false,
    error: 'Route not found'
  };
  res.status(404).json(response);
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  
  const response: ApiResponse<never> = {
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message
  };
  
  res.status(500).json(response);
});

// Start server
app.listen(PORT, () => {
  console.log(`Tax Calculator API is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;