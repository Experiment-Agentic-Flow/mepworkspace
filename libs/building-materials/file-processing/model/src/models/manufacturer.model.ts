export interface Manufacturer {
  id: string;
  name: string;
}

export interface ManufacturerResponse {
  items: Manufacturer[];
  itemCount: number;
  pageNumber: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
