export type PendingMissedSymbolsData = {
  searchId: string;
  searchName: string;
  missedSymbols: {
    x: number;
    y: number;
  }[];
  symbolWidth: number;
  symbolHeight: number;
};
