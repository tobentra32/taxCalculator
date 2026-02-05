import { Request, Response } from 'express';
import {
  calculateTax,
  calculateCurrentLawTax,
  calculateProposedLawTax
} from '../services/taxCalculatorService';
import {
  CalculateTaxRequest,
  CurrentTaxRequest,
  ProposedTaxRequest,
  ApiResponse,
  TaxCalculationResponse,
  CurrentLawTaxResult,
  ProposedLawTaxResult
} from '../types/taxTypes';

export class TaxController {
  // Health check endpoint
  static healthCheck(req: Request, res: Response): void {
    const response: ApiResponse<{ status: string; message: string }> = {
      success: true,
      data: {
        status: 'OK',
        message: 'Tax Calculator API is running'
      }
    };
    res.json(response);
  }

  // Main calculation endpoint
  static calculateTax(req: Request, res: Response): void {
    try {
      const { grossIncome, deductions = {}, calculateProposed = true } = req.body as CalculateTaxRequest;
      
      if (!grossIncome || isNaN(grossIncome) || grossIncome <= 0) {
        const response: ApiResponse<never> = {
          success: false,
          error: 'Please provide a valid grossIncome (positive number)'
        };
        res.status(400).json(response);
        return;
      }
      
      // Calculate both tax systems
      const result: TaxCalculationResponse = calculateTax(
        parseFloat(grossIncome.toString()),
        deductions,
        calculateProposed
      );
      
      const response: ApiResponse<TaxCalculationResponse> = {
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

  // Current tax calculation endpoint
  static calculateCurrentTax(req: Request, res: Response): void {
    try {
      const { grossIncome, deductions = {} } = req.body as CurrentTaxRequest;
      
      if (!grossIncome || isNaN(grossIncome) || grossIncome <= 0) {
        const response: ApiResponse<never> = {
          success: false,
          error: 'Please provide a valid grossIncome (positive number)'
        };
        res.status(400).json(response);
        return;
      }
      
      const isExempt = parseFloat(grossIncome.toString()) <= 840000;
      const result: CurrentLawTaxResult = calculateCurrentLawTax(
        parseFloat(grossIncome.toString()),
        deductions,
        isExempt
      );
      
      const response: ApiResponse<CurrentLawTaxResult> = {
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

  // Proposed tax calculation endpoint
  static calculateProposedTax(req: Request, res: Response): void {
    try {
      const { grossIncome, deductions = {} } = req.body as ProposedTaxRequest;
      
      if (!grossIncome || isNaN(grossIncome) || grossIncome <= 0) {
        const response: ApiResponse<never> = {
          success: false,
          error: 'Please provide a valid grossIncome (positive number)'
        };
        res.status(400).json(response);
        return;
      }
      
      const isExempt = parseFloat(grossIncome.toString()) <= 840000;
      const result: ProposedLawTaxResult = calculateProposedLawTax(
        parseFloat(grossIncome.toString()),
        deductions,
        isExempt
      );
      
      const response: ApiResponse<ProposedLawTaxResult> = {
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

  // Batch calculation endpoint
  static calculateBatch(req: Request, res: Response): void {
    try {
      const calculations = req.body as CalculateTaxRequest[];
      
      if (!Array.isArray(calculations)) {
        const response: ApiResponse<never> = {
          success: false,
          error: 'Please provide an array of calculation requests'
        };
        res.status(400).json(response);
        return;
      }
      
      const results = calculations.map((calc, index) => {
        try {
          const { grossIncome, deductions = {}, calculateProposed = true } = calc;
          
          if (!grossIncome || isNaN(grossIncome) || grossIncome <= 0) {
            throw new Error(`Invalid grossIncome at index ${index}`);
          }
          
          return calculateTax(
            parseFloat(grossIncome.toString()),
            deductions,
            calculateProposed
          );
        } catch (error) {
          throw new Error(`Error processing calculation at index ${index}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      });
      
      const response: ApiResponse<TaxCalculationResponse[]> = {
        success: true,
        data: results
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