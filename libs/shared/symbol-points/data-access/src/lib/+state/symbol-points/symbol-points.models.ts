/**
 * Interface for the 'SymbolPoints' data
 */
export interface SymbolPointsEntity {
  id: string | number; // Primary ID
}

export interface SymbolPoint {
  id:string,
  name: string,
  fileType: string,
  isChecked?: boolean,
  tags: [],
  url: string
}
