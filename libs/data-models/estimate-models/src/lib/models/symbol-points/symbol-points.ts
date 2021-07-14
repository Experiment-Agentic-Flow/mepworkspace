export interface SymbolPoint {
    id: string,
    name: string,
    fileType: string,
    tags: string[],
    url: string
  }

  export interface SymbolPointIds {
    status: string;
    message: string;
    data: chosenSymbolPointIDs
  }

  export interface chosenSymbolPointIDs {
    chosenSymbolPointIds: string[]
  }