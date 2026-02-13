import {
  TaxBracket,
  Deductions,
  TaxBreakdownItem,
  NewLawTaxResult,
} from '../types/taxTypes';

// Constants
export const MINIMUM_WAGE_THRESHOLD = 840000;


// Proposed Law Tax Brackets
export const NEW_TAX_BRACKETS: TaxBracket[] = [
  { limit: 800000, rate: 0.00 },
  { limit: 2200000, rate: 0.15 },
  { limit: 9000000, rate: 0.18 },
  { limit: 13000000, rate: 0.21 },
  { limit: 25000000, rate: 0.23 },
  { limit: Infinity, rate: 0.25 }
];

// Utility functions
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG").format(Math.round(amount));
}

// Calculate new law tax
export function calculateTax(
  grossIncome: number,
  deductions: Deductions = {},
  isExempt: boolean = false
): NewLawTaxResult {
  // Extract deductions with defaults
  const {
    nhfContribution = 0,
    nhisContribution = 0,
    pensionContribution = 0,
    loanInterest = 0,
    lifeInsurance = 0,
    annualRent = 0
  } = deductions;

  // If exempt, return zero tax
  if (isExempt) {
    return {
      annualTax: 0,
      monthlyTax: 0,
      effectiveRate: 0,
      monthlyTakeHome: grossIncome / 12,
      taxableIncome: 0,
      deductions: {
        additionalDeductions: 0,
        rentRelief: 0,
        nhfContribution: 0,
        nhisContribution: 0,
        pensionContribution: 0,
        loanInterest: 0,
        lifeInsurance: 0,
        annualRent: 0
      },
      taxBreakdown: []
    };
  }

  // Calculate deductions and reliefs
  const additionalDeductions = nhfContribution + nhisContribution +
    pensionContribution + loanInterest + lifeInsurance;

  const rentRelief = Math.min(annualRent * 0.2, 500000);

  const taxableIncome = Math.max(
    0,
    grossIncome - (additionalDeductions + rentRelief)
  );

  // Calculate tax using brackets
  const { taxBreakdown, totalTax } = calculateTaxUsingBrackets(
    taxableIncome,
    NEW_TAX_BRACKETS
  );

  const effectiveRate = grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0;
  const monthlySalary = grossIncome / 12;
  const monthlyTax = totalTax / 12;

  return {
    annualTax: totalTax,
    monthlyTax,
    effectiveRate,
    monthlyTakeHome: monthlySalary - monthlyTax,
    taxableIncome,
    deductions: {
      additionalDeductions,
      rentRelief,
      nhfContribution,
      nhisContribution,
      pensionContribution,
      loanInterest,
      lifeInsurance,
      annualRent
    },
    taxBreakdown
  };
}

// Generic function to calculate tax using brackets
function calculateTaxUsingBrackets(
  taxableIncome: number,
  brackets: TaxBracket[]
): { taxBreakdown: TaxBreakdownItem[], totalTax: number } {
  let remainingIncome = taxableIncome;
  const taxBreakdown: TaxBreakdownItem[] = [];
  let totalTax = 0;

  for (const bracket of brackets) {
    const taxableAmount = Math.min(bracket.limit, Math.max(0, remainingIncome));
    const tax = taxableAmount * bracket.rate;

    taxBreakdown.push({
      taxableAmount,
      rate: bracket.rate,
      tax
    });

    totalTax += tax;
    remainingIncome -= taxableAmount;

    if (remainingIncome <= 0) break;
  }

  return { taxBreakdown, totalTax };
}

