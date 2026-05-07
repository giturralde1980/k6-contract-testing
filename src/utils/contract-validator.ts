import { Contract, ContractField, ContractResult, ContractSchema, ContractViolation } from '@contracts/core/types';

function validateField(value: unknown, field: ContractField, path: string): ContractViolation[] {
  const violations: ContractViolation[] = [];

  if (value === null || value === undefined) {
    if (field.required) {
      violations.push({ field: path, expected: `required ${field.type}`, received: value });
    }
    return violations;
  }

  const actualType = Array.isArray(value) ? 'array' : typeof value;

  if (actualType !== field.type) {
    violations.push({ field: path, expected: field.type, received: actualType });
    return violations;
  }

  if (field.type === 'string' && typeof value === 'string') {
    if (field.minLength !== undefined && value.length < field.minLength) {
      violations.push({ field: path, expected: `minLength ${field.minLength}`, received: value.length });
    }
    if (field.maxLength !== undefined && value.length > field.maxLength) {
      violations.push({ field: path, expected: `maxLength ${field.maxLength}`, received: value.length });
    }
    if (field.pattern && !field.pattern.test(value)) {
      violations.push({ field: path, expected: `pattern ${field.pattern}`, received: value });
    }
  }

  if (field.type === 'number' && typeof value === 'number') {
    if (field.minimum !== undefined && value < field.minimum) {
      violations.push({ field: path, expected: `minimum ${field.minimum}`, received: value });
    }
    if (field.maximum !== undefined && value > field.maximum) {
      violations.push({ field: path, expected: `maximum ${field.maximum}`, received: value });
    }
  }

  if (field.type === 'object' && field.properties && typeof value === 'object') {
    const nested = validateSchema(value as Record<string, unknown>, field.properties, path);
    violations.push(...nested);
  }

  if (field.type === 'array' && field.items && Array.isArray(value)) {
    value.forEach((item, i) => {
      const nested = validateField(item, field.items!, `${path}[${i}]`);
      violations.push(...nested);
    });
  }

  if (field.enum && !field.enum.includes(value)) {
    violations.push({ field: path, expected: `one of ${field.enum.join(', ')}`, received: value });
  }

  return violations;
}

function validateSchema(
  data: Record<string, unknown>,
  schema: ContractSchema,
  prefix = '',
): ContractViolation[] {
  const violations: ContractViolation[] = [];

  for (const [key, field] of Object.entries(schema)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const value = data[key];
    violations.push(...validateField(value, field, path));
  }

  return violations;
}

export function validateContract(data: unknown, contract: Contract): ContractResult {
  if (typeof data !== 'object' || data === null) {
    return {
      passed: false,
      violations: [{ field: 'root', expected: 'object', received: typeof data }],
    };
  }

  const violations = validateSchema(data as Record<string, unknown>, contract.schema);
  return { passed: violations.length === 0, violations };
}

export function validateArrayContract(data: unknown, itemContract: Contract): ContractResult {
  if (!Array.isArray(data)) {
    return {
      passed: false,
      violations: [{ field: 'root', expected: 'array', received: typeof data }],
    };
  }

  const allViolations: ContractViolation[] = [];

  data.forEach((item: unknown, index: number) => {
    const result = validateContract(item, itemContract);
    if (!result.passed) {
      result.violations.forEach((v) => {
        allViolations.push({ ...v, field: `[${index}].${v.field}` });
      });
    }
  });

  return { passed: allViolations.length === 0, violations: allViolations };
}
