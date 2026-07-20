export interface BatchResponse<T> {
  requestCount: number;
  missingCount: number;
  itemCount: number;
  items: T[];
}
