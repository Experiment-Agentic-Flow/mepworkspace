import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/costlibrary';
import { CrudService } from '../../CrudService';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService extends CrudService {
  
  constructor(http: HttpClient) {
    // Use persist or not    
    // For dev, server side (mongo and CL svc) must be installed and running before using persist
    // If not using persist, pass "api/costlibraries" to super; otherwise, pass "http://localhost:49792"
    // TODO: Add costLibraryURI to configuration service/PersistConfig
    super("http://localhost:49792", "libraries", http);
  }

  // Library specific ops
  createCostLibrary(costLibrary: CostLibraryCreateDto): Observable<CostLibraryCreateDto> {
    return this.postRequest<CostLibraryCreateDto>("create", costLibrary)
      .pipe(tap(data => console.log('createCostLibrary: ' + JSON.stringify(data))));
  }

  // TODO: Return Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<any> {
    return this.getRequest<any>(`${id}/spreadsheet`);
  }

  // May not need these if using super's
  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.get<CostLibraryDto[]>();
  }

  deleteCostLibrary(id: string): Observable<boolean> {
    return this.delete(id);
  }

  updateCostLibrary(values: {[key: string]: any}): Observable<CostLibraryDto> {
    return this.update<CostLibraryDto>(values);
  }
}