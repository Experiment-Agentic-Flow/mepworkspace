export type BulkEditEntityName = 'cable' | 'supply' | 'db' | 'load' | 'pd';

export interface BulkEditEntity {
  id: string | number; // Primary ID
  name: string;
}
