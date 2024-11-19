export interface ManufacturersData {
  itemCount: number,
  totalPages: number,
  totalItems: number,
  items: Manufacturer[],
  pageNumber: number,
  pageSize: number
}

export interface Manufacturer {
  name: string;
  image: string;
}
