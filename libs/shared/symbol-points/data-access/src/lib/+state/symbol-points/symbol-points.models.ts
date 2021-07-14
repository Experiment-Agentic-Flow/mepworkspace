/**
 * Interface for the 'SymbolPoints' data
 */
export interface SymbolPointsEntity {
  id: string | number; 
}

export interface SymbolPoint {
  id: string,
  name: string,
  fileType: string,
  tags: [],
  url: string
}

