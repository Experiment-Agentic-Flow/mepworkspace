import { Observable } from 'rxjs';
import { TrimbleContentListItem } from '../../data-access/src/lib/models/trimble-content-list-item.model';

export abstract class TrimbleContentExplorerApi {
  abstract extendedData$: Observable<TrimbleContentListItem[]>;

  abstract getExtendedData(topazIds: string[]): void;
}