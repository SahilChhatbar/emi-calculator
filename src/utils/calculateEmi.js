export function calculateEmi(principal, annualRate, tenure) {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(tenure)
  ) {
    throw new Error("Loan inputs must be finite numbers.");
  }

  if (principal <= 0) {
    throw new Error("Principal must be greater than zero.");
  }

  if (annualRate < 0 || annualRate > 100) {
    throw new Error("Annual interest rate must be between 0 and 100.");
  }

  if (tenure <= 0 || !Number.isInteger(tenure)) {
    throw new Error("Tenure must be a positive whole number.");
  }

  if (annualRate === 0) {
    return {
      monthlyEmi: principal / tenure,
      totalInterest: 0,
      totalPayment: principal,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  const growthFactor = Math.pow(1 + monthlyRate, tenure);
  const denominator = growthFactor - 1;

  if (!Number.isFinite(growthFactor) || denominator <= 0) {
    throw new Error("Calculation overflowed or produced an invalid factor.");
  }

  const monthlyEmi = (principal * monthlyRate * growthFactor) / denominator;
  const totalPayment = monthlyEmi * tenure;
  const totalInterest = totalPayment - principal;

  if (
    !Number.isFinite(monthlyEmi) ||
    !Number.isFinite(totalPayment) ||
    !Number.isFinite(totalInterest)
  ) {
    throw new Error("Calculated EMI values are not finite.");
  }

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
  };
}
