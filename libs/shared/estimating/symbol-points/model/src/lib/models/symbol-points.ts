export interface SymbolPoint {
  id: string;
  name: string;
  fileType: string;
  tags: string[];
  url: string;
}

export interface SymbolPoints {
  status: string;
  message: string;
  data: SymbolPoint[];
}

export interface SymbolPointIds {
  status: string;
  message: string;
  data: chosenSymbolPointIDs;
}

export interface DefaultSymbolPointIds {
  status: string;
  message: string;
  data: string[];
}

export interface chosenSymbolPointIDs {
  chosenSymbolPointIds: string[];
}
