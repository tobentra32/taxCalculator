import { Request, Response } from 'express';
import {
  calculateTax
} from '../services/taxCalculatorService';
import {
  CalculateTaxRequest,
  OldTaxRequest,
  NewTaxRequest,
  ApiResponse,
  TaxCalculationResponse,
  OldLawTaxResult,
  NewLawTaxResult
} from '../types/taxTypes';

export class TaxController {
  // Main calculation endpoint
  static calculateTax(req: Request, res: Response): void {
    try {
      const { grossIncome, deductions = {} } = req.body as NewTaxRequest;
      
      if (!grossIncome || isNaN(grossIncome) || grossIncome <= 0) {
        const response: ApiResponse<never> = {
          success: false,
          error: 'Please provide a valid grossIncome (positive number)'
        };
        res.status(400).json(response);
        return;
      }
      
      const isExempt = parseFloat(grossIncome.toString()) <= 840000;
      const result: NewLawTaxResult = calculateTax(
        parseFloat(grossIncome.toString()),
        deductions,
        isExempt
      );
      
      const response: ApiResponse<NewLawTaxResult> = {
        success: true,
        data: result
      };
      
      res.json(response);
      
    } catch (error) {
      const response: ApiResponse<never> = {
        success: false,
        error: error instanceof Error ? error.message : 'An unknown error occurred'
      };
      res.status(400).json(response);
    }
  }

  
}