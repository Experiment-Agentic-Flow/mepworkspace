export interface ManufacturersData {
  itemCount: number,
  totalPages: number,
  totalItems: number,
  items: Manufacturer[],
  pageNumber: number,
  pageSize: number
}

export interface Manufacturer {
  id: number;
  name: string;
  alternativeName: string;
  image: string;
}
