export interface CategoriesData {
  itemCount: number;
  totalPages: number;
  totalItems: number;
  items: Category[];
  pageNumber: number;
  pageSize: number;
}

export interface Category {
  id: number;
  name: string;
  image: string;
}
