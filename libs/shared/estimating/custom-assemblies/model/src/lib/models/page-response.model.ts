export interface PageResponse<T> {
    itemCount: number;
    totalPages: number;
    totalItems: number;
    items?: Array<T>;
}
