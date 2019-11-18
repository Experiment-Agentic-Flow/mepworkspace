import { MockCrudService } from '../../mock.crud.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { Observable } from 'rxjs';

/*
@Injectable({
  providedIn: 'root'
})
*/
export class MockCostLibraryItemService extends MockCrudService {
   public env: TwinePersistConfig;

  constructor() {
    super();
  }

  checkWbsIsInUse(wbsIds: string[]): Observable<boolean> {
    return this.postRequest<boolean>('CheckWbsIsInUse', wbsIds);
  }
}