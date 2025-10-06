import { Observable } from 'rxjs';
import { ContentItem } from './content-item.model';

export interface ContentProvider<T = any> {
  /** Key to identify the content provider */
  providerKey: string;

  getContentDetails: (itemId: string) => Observable<ContentItem<T>>;
}
