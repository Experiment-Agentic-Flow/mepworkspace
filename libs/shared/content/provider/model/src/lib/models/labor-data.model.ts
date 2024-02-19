export interface LaborData {
  value?: number;
  uom?: string;
  laborValues?: { [key: string]: number };
}
