import { ContentListItem } from './content-list-item.model';

export interface ContentListItemsByIdsResponse {
  items: ContentListItem[];
  requestedCount: number;
  missingCount: number;
  itemCount: number;
}
