import {
  TaxBracket,
  Deductions,
  TaxBreakdownItem,
  CurrentLawDeductions,
  ProposedLawDeductions,
  CurrentLawTaxResult,
  ProposedLawTaxResult,
  ComparisonDiff,
  ComparisonResult,
  TaxCalculationResponse
} from '../types/taxTypes';

// Constants
export const MINIMUM_WAGE_THRESHOLD = 840000;

// Current Law Tax Brackets
export const CURRENT_TAX_BRACKETS: TaxBracket[] = [
  { limit: 300000, rate: 0.07 },
  { limit: 300000, rate: 0.11 },
  { limit: 500000, rate: 0.15 },
  { limit: 500000, rate: 0.19 },
  { limit: 1600000, rate: 0.21 },
  { limit: Infinity, rate: 0.24 }
];

// Proposed Law Tax Brackets
export const PROPOSED_TAX_BRACKETS: TaxBracket[] = [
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

// Main calculation function
export function calculateTax(
  grossIncome: number,
  deductions: Deductions = {},
  calculateProposed: boolean = true
): TaxCalculationResponse {
  if (isNaN(grossIncome) || grossIncome <= 0) {
    throw new Error("Please enter a valid gross annual income.");
  }

  const isExempt = grossIncome <= MINIMUM_WAGE_THRESHOLD;

  const currentLawResult = calculateCurrentLawTax(grossIncome, deductions, isExempt);
  const proposedLawResult = calculateProposedLawTax(grossIncome, deductions, isExempt);

  const comparison = compareTaxSystems(currentLawResult, proposedLawResult);

  return {
    isExempt,
    currentLaw: currentLawResult,
    proposedLaw: proposedLawResult,
    comparison
  };
}

// Calculate current law tax
export function calculateCurrentLawTax(
  grossIncome: number,
  deductions: Deductions = {},
  isExempt: boolean = false
): CurrentLawTaxResult {
  // Extract deductions with defaults
  const {
    nhfContribution = 0,
    nhisContribution = 0,
    pensionContribution = 0,
    loanInterest = 0,
    lifeInsurance = 0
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
        personalRelief: 0,
        consolidatedRelief: 0,
        additionalDeductions: 0,
        nhfContribution: 0,
        nhisContribution: 0,
        pensionContribution: 0,
        loanInterest: 0,
        lifeInsurance: 0
      },
      taxBreakdown: []
    };
  }

  // Calculate reliefs and deductions
  let consolidatedRelief = Math.max(grossIncome * 0.01, 200000);
  
  const additionalDeductions = nhfContribution + nhisContribution + 
                               pensionContribution + loanInterest + lifeInsurance;
  
  const personalRelief = (grossIncome - additionalDeductions) * 0.2;
  
  const taxableIncome = Math.max(
    0,
    grossIncome - (personalRelief + consolidatedRelief + additionalDeductions)
  );

  // Calculate tax using brackets
  const { taxBreakdown, totalTax } = calculateTaxUsingBrackets(
    taxableIncome,
    CURRENT_TAX_BRACKETS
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
      personalRelief,
      consolidatedRelief,
      additionalDeductions,
      nhfContribution,
      nhisContribution,
      pensionContribution,
      loanInterest,
      lifeInsurance
    },
    taxBreakdown
  };
}

// Calculate proposed law tax
export function calculateProposedLawTax(
  grossIncome: number,
  deductions: Deductions = {},
  isExempt: boolean = false
): ProposedLawTaxResult {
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
    PROPOSED_TAX_BRACKETS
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

// Compare tax systems
export function compareTaxSystems(
  current: CurrentLawTaxResult,
  proposed: ProposedLawTaxResult
): ComparisonResult {
  const annualTaxDiff = current.annualTax - proposed.annualTax;
  const monthlyTaxDiff = current.monthlyTax - proposed.monthlyTax;
  const rateDiff = current.effectiveRate - proposed.effectiveRate;
  const takeHomeDiff = proposed.monthlyTakeHome - current.monthlyTakeHome;

  let conclusion = "";
  let conclusionStyle = {
    backgroundColor: "",
    color: ""
  };

  if (proposed.annualTax < current.annualTax) {
    conclusion = `With the proposed tax law, you would pay ₦${formatCurrency(Math.abs(monthlyTaxDiff))} less in monthly tax and take home ₦${formatCurrency(takeHomeDiff)} more per month compared to the current tax law.`;
    conclusionStyle = {
      backgroundColor: "#d4edda",
      color: "#155724"
    };
  } else if (proposed.annualTax > current.annualTax) {
    conclusion = `With the proposed tax law, you would pay ₦${formatCurrency(Math.abs(monthlyTaxDiff))} more in monthly tax and take home ₦${formatCurrency(Math.abs(takeHomeDiff))} less per month compared to the current tax law.`;
    conclusionStyle = {
      backgroundColor: "#f8d7da",
      color: "#721c24"
    };
  } else {
    conclusion = "Both tax systems result in the same tax amount for your income level.";
    conclusionStyle = {
      backgroundColor: "#fff3cd",
      color: "#856404"
    };
  }

  return {
    annualTaxDiff: {
      amount: annualTaxDiff,
      formatted: annualTaxDiff > 0 
        ? `₦${formatCurrency(annualTaxDiff)} less`
        : `₦${formatCurrency(Math.abs(annualTaxDiff))} more`,
      isPositive: annualTaxDiff > 0
    },
    monthlyTaxDiff: {
      amount: monthlyTaxDiff,
      formatted: monthlyTaxDiff > 0
        ? `₦${formatCurrency(monthlyTaxDiff)} less`
        : `₦${formatCurrency(Math.abs(monthlyTaxDiff))} more`,
      isPositive: monthlyTaxDiff > 0
    },
    rateDiff: {
      amount: rateDiff,
      formatted: rateDiff > 0
        ? `${Math.round(rateDiff)}% less`
        : `${Math.abs(Math.round(rateDiff))}% more`,
      isPositive: rateDiff > 0
    },
    takeHomeDiff: {
      amount: takeHomeDiff,
      formatted: takeHomeDiff > 0
        ? `₦${formatCurrency(takeHomeDiff)} more`
        : `₦${formatCurrency(Math.abs(takeHomeDiff))} less`,
      isPositive: takeHomeDiff > 0
    },
    conclusion,
    conclusionStyle
  };
}