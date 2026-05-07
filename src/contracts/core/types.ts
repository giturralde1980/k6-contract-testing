// Primitive validators
export type Validator<T> = (value: unknown) => value is T;

export interface ContractField {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null';
  required?: boolean;
  nullable?: boolean;
  items?: ContractField;           // for array type
  properties?: ContractSchema;    // for object type
  enum?: unknown[];
  pattern?: RegExp;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
}

export type ContractSchema = Record<string, ContractField>;

export interface Contract {
  name: string;
  schema: ContractSchema;
}

export interface ContractViolation {
  field: string;
  expected: string;
  received: unknown;
}

export interface ContractResult {
  passed: boolean;
  violations: ContractViolation[];
}
