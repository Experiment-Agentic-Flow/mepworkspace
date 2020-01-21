import { ContentDataService } from '@hcworkspace/content-data';
import { StateService } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

export class PersistStateService extends StateService {
  constructor(private contentDataService: ContentDataService) {
    super();
  }
  createCustomer(name: string): Observable<string> {
    return this.contentDataService.createCustomer(name);
  }
}
