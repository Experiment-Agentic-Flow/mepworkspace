export interface PageLinks {
  self: string;
  first?: string;
  previous?: string;
  next?: string;
  last?: string;
}

export interface PageResponseTrimbleApiStandards<T> {
  pageIndex: number;
  pageSize: number;
  totalItems: number;
  items?: Array<T>;
  links?: PageLinks;
}
