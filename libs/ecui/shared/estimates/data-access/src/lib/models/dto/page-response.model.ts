export interface PageResponse<T> {
    itemCount: number;
    totalPages: number;
    totalElements: number;
    items?: Array<T>;
}
