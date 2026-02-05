// Type definitions for the tax calculator

export interface TaxBracket {
  limit: number;
  rate: number;
}

export interface Deductions {
  nhfContribution?: number;
  nhisContribution?: number;
  pensionContribution?: number;
  loanInterest?: number;
  lifeInsurance?: number;
  annualRent?: number;
}

export interface TaxBreakdownItem {
  taxableAmount: number;
  rate: number;
  tax: number;
}

export interface CurrentLawDeductions {
  personalRelief: number;
  consolidatedRelief: number;
  additionalDeductions: number;
  nhfContribution: number;
  nhisContribution: number;
  pensionContribution: number;
  loanInterest: number;
  lifeInsurance: number;
}

export interface ProposedLawDeductions {
  additionalDeductions: number;
  rentRelief: number;
  nhfContribution: number;
  nhisContribution: number;
  pensionContribution: number;
  loanInterest: number;
  lifeInsurance: number;
  annualRent: number;
}

export interface TaxResult {
  annualTax: number;
  monthlyTax: number;
  effectiveRate: number;
  monthlyTakeHome: number;
  taxableIncome: number;
  taxBreakdown: TaxBreakdownItem[];
}

export interface CurrentLawTaxResult extends TaxResult {
  deductions: CurrentLawDeductions;
}

export interface ProposedLawTaxResult extends TaxResult {
  deductions: ProposedLawDeductions;
}

export interface ComparisonDiff {
  amount: number;
  formatted: string;
  isPositive: boolean;
}

export interface ComparisonResult {
  annualTaxDiff: ComparisonDiff;
  monthlyTaxDiff: ComparisonDiff;
  rateDiff: ComparisonDiff;
  takeHomeDiff: ComparisonDiff;
  conclusion: string;
  conclusionStyle: {
    backgroundColor: string;
    color: string;
  };
}

export interface TaxCalculationResponse {
  isExempt: boolean;
  currentLaw: CurrentLawTaxResult;
  proposedLaw: ProposedLawTaxResult;
  comparison: ComparisonResult;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Request interfaces
export interface CalculateTaxRequest {
  grossIncome: number;
  deductions?: Deductions;
  calculateProposed?: boolean;
}

export interface CurrentTaxRequest {
  grossIncome: number;
  deductions?: Deductions;
}

export interface ProposedTaxRequest {
  grossIncome: number;
  deductions?: Deductions;
}