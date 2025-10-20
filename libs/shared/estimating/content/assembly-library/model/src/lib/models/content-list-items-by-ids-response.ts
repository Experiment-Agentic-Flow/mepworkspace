import { ContentListItem } from './content-list-item';

export interface ContentListItemsByIdsResponse {
  items: ContentListItem[];
  requestedCount: number;
  missingCount: number;
  itemCount: number;
}
