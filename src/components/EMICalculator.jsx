import { useState } from "react";
import { calculateEmi } from "../utils/calculateEmi";

const INITIAL_FORM_DATA = {
  amount: "",
  interestRate: "",
  tenure: "",
};

const INITIAL_ERRORS = {
  amount: "",
  interestRate: "",
  tenure: "",
};

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function parseNumericInput(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { empty: true, value: NaN };
  }

  return { empty: false, value: Number(trimmed) };
}

function getInputClasses(hasError) {
  const baseClasses =
    "w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2";

  if (hasError) {
    return `${baseClasses} border-red-500 focus:border-red-500 focus:ring-red-500`;
  }

  return `${baseClasses} border-gray-300 focus:border-blue-500 focus:ring-blue-500`;
}

export default function EMICalculator() {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [result, setResult] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setResult(null);
  }

  function validateForm() {
    const nextErrors = { ...INITIAL_ERRORS };

    const amountInput = parseNumericInput(formData.amount);
    if (amountInput.empty) {
      nextErrors.amount = "Loan amount is required.";
    } else if (!Number.isFinite(amountInput.value)) {
      nextErrors.amount = "Loan amount must be a valid number.";
    } else if (amountInput.value <= 0) {
      nextErrors.amount = "Loan amount must be greater than zero.";
    }

    const rateInput = parseNumericInput(formData.interestRate);
    if (rateInput.empty) {
      nextErrors.interestRate = "Interest rate is required.";
    } else if (!Number.isFinite(rateInput.value)) {
      nextErrors.interestRate = "Interest rate must be a valid number.";
    } else if (rateInput.value < 0 || rateInput.value > 100) {
      nextErrors.interestRate = "Interest rate must be between 0 and 100.";
    }

    const tenureInput = parseNumericInput(formData.tenure);
    if (tenureInput.empty) {
      nextErrors.tenure = "Loan tenure is required.";
    } else if (!Number.isFinite(tenureInput.value)) {
      nextErrors.tenure = "Tenure must be a valid number.";
    } else if (tenureInput.value <= 0 || !Number.isInteger(tenureInput.value)) {
      nextErrors.tenure = "Tenure must be a positive whole number.";
    }

    setErrors(nextErrors);

    if (nextErrors.amount || nextErrors.interestRate || nextErrors.tenure) {
      return null;
    }

    return {
      principal: amountInput.value,
      annualRate: rateInput.value,
      tenure: tenureInput.value,
    };
  }

  function handleSubmit(e) {
    e.preventDefault();

    const validValues = validateForm();
    if (!validValues) {
      return;
    }

    try {
      const calculated = calculateEmi(
        validValues.principal,
        validValues.annualRate,
        validValues.tenure,
      );
      setResult(calculated);
    } catch {
      setResult(null);
    }
  }

  function handleReset() {
    setFormData(INITIAL_FORM_DATA);
    setErrors(INITIAL_ERRORS);
    setResult(null);
  }

  function formatCurrency(value) {
    if (!Number.isFinite(value)) {
      return CURRENCY_FORMATTER.format(0);
    }

    return CURRENCY_FORMATTER.format(value);
  }

  const displayMonthlyEmi = result ? result.monthlyEmi : 0;
  const displayTotalInterest = result ? result.totalInterest : 0;
  const displayTotalPayment = result ? result.totalPayment : 0;

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <section className="w-full max-w-3xl bg-white rounded-xl shadow-md p-6 md:p-8">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Loan EMI Calculator
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Calculate your monthly loan repayments.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 min-w-0"
          >
            <div>
              <label
                htmlFor="amount"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Loan Amount (₹)
              </label>
              <input
                id="amount"
                name="amount"
                type="text"
                inputMode="decimal"
                placeholder="Enter loan amount"
                value={formData.amount}
                onChange={handleChange}
                aria-invalid={Boolean(errors.amount)}
                className={getInputClasses(Boolean(errors.amount))}
              />
              {errors.amount && (
                <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="interestRate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Annual Interest Rate (%)
              </label>
              <input
                id="interestRate"
                name="interestRate"
                type="text"
                inputMode="decimal"
                placeholder="Enter interest rate"
                value={formData.interestRate}
                onChange={handleChange}
                aria-invalid={Boolean(errors.interestRate)}
                className={getInputClasses(Boolean(errors.interestRate))}
              />
              {errors.interestRate && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.interestRate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tenure"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Loan Tenure (Months)
              </label>
              <input
                id="tenure"
                name="tenure"
                type="text"
                inputMode="numeric"
                placeholder="Enter tenure in months"
                value={formData.tenure}
                onChange={handleChange}
                aria-invalid={Boolean(errors.tenure)}
                className={getInputClasses(Boolean(errors.tenure))}
              />
              {errors.tenure && (
                <p className="mt-1 text-xs text-red-600">{errors.tenure}</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
              >
                Calculate EMI
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-gray-200 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </form>

          <div
            aria-live="polite"
            className="min-w-0 rounded-xl bg-blue-50 p-6 flex flex-col justify-center border border-blue-100"
          >
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly EMI</p>
              <p className="mt-1 text-3xl font-bold text-blue-700 wrap-break-word tabular-nums">
                {formatCurrency(displayMonthlyEmi)}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-blue-200 space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Interest
                </p>
                <p className="mt-0.5 text-lg font-semibold text-gray-900 wrap-break-word tabular-nums">
                  {formatCurrency(displayTotalInterest)}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Payment
                </p>
                <p className="mt-0.5 text-lg font-semibold text-gray-900 wrap-break-word tabular-nums">
                  {formatCurrency(displayTotalPayment)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
