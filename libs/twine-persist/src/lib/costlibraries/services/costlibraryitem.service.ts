import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CrudService } from '../../CrudService';
import { ItemDto } from 'apps/twineui/src/app/dto/item';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryItemService extends CrudService {
  
  constructor(http: HttpClient) {
    // Use persist or not    
    // For dev, server side (mongo and CL svc) must be installed and running before using persist
    // If not using persist, pass "api/items" to super; otherwise, pass "http://localhost:49792"
    // TODO: Add costLibraryURI to configuration service/PersistConfig
    super("http://localhost:49792", "items", http);
  }

  // Library Item specific ops
  createCostLibraryItem(costLibraryItem: ItemDto): Observable<ItemDto> {
    return this.postRequest<ItemDto>("create", costLibraryItem)
      .pipe(tap(data => console.log('createCostLibraryItem: ' + JSON.stringify(data))));
  }

  deleteCostLibraryItem(id: string): Observable<boolean> {
    return this.delete(id);
  }

  updateCostLibraryItem(values: {[key: string]: any}): Observable<ItemDto> {
    return this.update<ItemDto>(values);
  }
}