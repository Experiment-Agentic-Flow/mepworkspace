export type Tag = string;

export enum TagType {
  Project = 'Project',
  WorkPackage = 'WorkPackage',
}

export interface TagQueryParams {
  tagType: TagType;
  query?: string;
  pageIndex?: number;
  pageSize?: number;
}
