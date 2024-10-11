export interface JSend<T> {
  status: string;
  message: string;
  data: T;
}

export interface SymbolPoint {
  id: string;
  name: string;
  fileType: string;
  tags: string[];
  url: string;
  isDefault: boolean;
}

export interface SymbolPointUpdateRequest {
  id: string;
  name: string;
}

export interface SymbolPointCompanySetting {
  /**
   * Ids of chosen default symbol points.
   */
  chosenDefaultSymbolPointIds: string[];

  /**
   * Ids of chosen company symbol points.
   */
  chosenSymbolPointIds: string[];
}

export interface SaveSymbolPointCompanySettingsRequest {
  /**
   * Ids of chosen default symbol points.
   */
  chosenDefaultSymbolPointIds?: string[];

  /**
   * Ids of chosen company symbol points.
   */
  chosenSymbolPointIds?: string[];
}
