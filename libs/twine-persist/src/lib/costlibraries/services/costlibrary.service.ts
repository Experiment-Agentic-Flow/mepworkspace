import { Injectable } from '@angular/core';
import { CostLibraryDto } from '../models/costlibrary';
import { Observable, of, observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CostlibraryService {
  costLibrariesArray: Array<CostLibraryDto> = [];

  // Read
  getAllCostLibraries(): Observable<CostLibraryDto[]> {
    return of(this.getMockCostLibraries());
  }

  private getMockCostLibraries() {
    if (this.costLibrariesArray.length <= 0) {
      let sampleItems: CostLibraryDto = { id: '0', name: 'Sample Cost Library' };

      this.costLibrariesArray.push(sampleItems);
    }
    return this.costLibrariesArray;
  }

  // Create
  createCostLibrary(costLibrary: CostLibraryDto): Observable<CostLibraryDto> {
    return of(this.createMockCostLibrary(costLibrary));
  }

  private createMockCostLibrary(costLibrary: CostLibraryDto) {
    this.costLibrariesArray.push(costLibrary);
    return costLibrary;
  }

  //Delete
  deleteCostLibrary(costLibraryId: string): Observable<boolean> {
    let index = this.costLibrariesArray.findIndex(d => d.id === costLibraryId);
    this.costLibrariesArray.splice(index, 1);
    return of(true);
  }
}
