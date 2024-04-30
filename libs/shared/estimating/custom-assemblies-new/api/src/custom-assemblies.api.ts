import { Observable } from 'rxjs';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
export abstract class CustomAssembliesApi {
  abstract getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]>;
  abstract getContentListItemsDetails(itemIds: string[]): Observable<any>[];
}