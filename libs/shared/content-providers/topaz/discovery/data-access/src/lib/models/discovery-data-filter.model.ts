export interface DiscoveryDataFilter {
  searchWords: string;
  pageSize: number;
  pageNumber: number;
  sort: [
    {
      property: string;
      direction: number;
    }
  ];
  continent: string;
}