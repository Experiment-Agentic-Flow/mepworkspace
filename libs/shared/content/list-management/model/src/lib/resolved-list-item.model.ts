import { ContentListItem } from './content-list-item.model';

export interface ResolvedListItem extends Omit<ContentListItem, 'id' | 'listId'> {}
