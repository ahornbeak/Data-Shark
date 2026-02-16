export type ValidationType = 'string' | 'number' | 'email' | 'phone' | 'date' | 'boolean';

export interface ValidationRule {
  required?: boolean;
  type?: ValidationType;
  min?: number;
  max?: number;
  pattern?: string;
  customMessage?: string;
}

export interface ColumnSchema {
  key: string;
  label: string;
  description: string;
  validation?: ValidationRule;
}

export interface ImportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  columns: ColumnSchema[];
}

export interface MigrationSOP {
  instructions: string;
  conversions: string[];
}

export interface ParsedDataRow {
  [key: string]: any;
  __errors?: Record<string, string>;
}

export enum AppState {
  SELECT_TEMPLATE = 'SELECT_TEMPLATE',
  INGEST_DATA = 'INGEST_DATA',
  PROCESSING = 'PROCESSING',
  REVIEW_DATA = 'REVIEW_DATA',
  ERROR = 'ERROR',
  MANAGE_TEMPLATES = 'MANAGE_TEMPLATES',
  SOP_MANAGER = 'SOP_MANAGER'
}

export interface ProcessingError {
  message: string;
  details?: string;
}