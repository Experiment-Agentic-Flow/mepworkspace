import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CrudService } from '../../CrudService';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryItemService extends CrudService {
  
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.costLibraryURI, "items", http);
  }

  // Library Item specific ops
  createCostLibraryItem(costLibraryItem: ItemDto): Observable<ItemDto> {
    return this.postRequest<ItemDto>("", costLibraryItem)
      .pipe(tap(data => console.log('createCostLibraryItem: ' + JSON.stringify(data))));
  }

  deleteCostLibraryItem(id: string): Observable<boolean> {
    return this.delete(id);
  }

  updateCostLibraryItem(values: {[key: string]: any}): Observable<ItemDto> {
    return this.update<ItemDto>(values);
  }
}