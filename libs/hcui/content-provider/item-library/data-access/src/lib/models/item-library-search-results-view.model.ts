export interface ItemLibrarySearchResultsViewModel {
  id: string;
  parentId: string;
  description: string;
  price: number;
  pricePer: string;
  priceQuantity: number;
  labor: number;
  laborQuantity: number;
  // laborType?: string;
  // laborValues: {
  //   "trimble": number,
  //   "necaNormal": number,
  //   "necaDifficult": number,
  //   "necaVeryDifficult": number,
  // }
  sizeString: string;
  material: string;
  itemType: string;
  manufacturer: string;
  quantityIs: string;
  catalogNumber: string;
}
