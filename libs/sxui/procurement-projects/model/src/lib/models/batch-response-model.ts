export class BatchResponse<T> {
  requestCount: number;
  missingCount: number;
  itemCount: number;
  items:
  {
    identifier: string,
    item: T
  }[];
}
