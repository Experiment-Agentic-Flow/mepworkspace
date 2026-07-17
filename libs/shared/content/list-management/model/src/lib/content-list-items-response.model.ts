import { ContentListItem } from './content-list-item.model';

export interface ContentListItemsResponse {
  data: ContentListItem[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
}
