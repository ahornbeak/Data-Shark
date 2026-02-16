import { ImportTemplate, ParsedDataRow } from '../types';

export const validateRow = (row: ParsedDataRow, template: ImportTemplate): Record<string, string> => {
  const errors: Record<string, string> = {};

  template.columns.forEach(col => {
    const value = row[col.key];
    const rules = col.validation;
    if (!rules) return;

    // Normalize value for checking
    const strVal = value === null || value === undefined ? '' : String(value).trim();
    const isEmpty = strVal === '';

    // Required check
    if (rules.required && isEmpty) {
      errors[col.key] = rules.customMessage || 'Required';
      return;
    }

    if (isEmpty) return; // Skip other checks if empty and not required

    // Type checks
    if (rules.type === 'number') {
        // Allow commas, strip currency symbols for loose validation if needed, 
        // but strictly "The Gobbler" should have cleaned it. 
        // Let's assume clean numbers or basic cleaning.
        const cleanNum = strVal.replace(/[$,]/g, '');
        if (isNaN(Number(cleanNum))) {
            errors[col.key] = 'Must be a number';
        } else {
            const num = Number(cleanNum);
            if (rules.min !== undefined && num < rules.min) errors[col.key] = `Min ${rules.min}`;
            if (rules.max !== undefined && num > rules.max) errors[col.key] = `Max ${rules.max}`;
        }
    }

    if (rules.type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(strVal)) errors[col.key] = 'Invalid email';
    }

    if (rules.type === 'phone') {
        // Very loose phone validation: at least 7 digits
        const digits = strVal.replace(/\D/g, '');
        if (digits.length < 7) errors[col.key] = 'Invalid phone';
    }

    if (rules.type === 'date') {
        // Expecting YYYY-MM-DD
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(strVal) || isNaN(Date.parse(strVal))) {
             errors[col.key] = 'Use YYYY-MM-DD';
        }
    }

    if (rules.type === 'boolean') {
        const lower = strVal.toLowerCase();
        if (!['yes', 'no', 'true', 'false', '1', '0', 'y', 'n'].includes(lower)) {
            errors[col.key] = 'Yes/No only';
        }
    }

    // Pattern check
    if (rules.pattern) {
      const regex = new RegExp(rules.pattern);
      if (!regex.test(strVal)) errors[col.key] = rules.customMessage || 'Invalid format';
    }
  });

  return errors;
};

export const validateAll = (data: ParsedDataRow[], template: ImportTemplate): ParsedDataRow[] => {
  return data.map(row => {
    const errors = validateRow(row, template);
    return { ...row, __errors: Object.keys(errors).length > 0 ? errors : undefined };
  });
};
