import { Observable } from 'rxjs';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
export abstract class CustomAssembliesApi {
  abstract getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]>;
  abstract getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]>;
}