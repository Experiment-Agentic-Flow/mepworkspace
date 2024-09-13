export type PendingMissedSymbolsData = {
  searchId: string;
  subSearchId: string;
  searchName: string;
  missedSymbols: {
    x: number;
    y: number;
  }[];
  symbolWidth: number;
  symbolHeight: number;
};
