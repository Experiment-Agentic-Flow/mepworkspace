export interface PageResponse<T>  {
    itemsCount: number;
    totalPages: number;
    totalItems: number;
    items: Array<T>;
}
