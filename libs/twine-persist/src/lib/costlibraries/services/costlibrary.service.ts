import { Injectable } from '@angular/core';
import { CostLibraryDto } from '../models/costlibrary';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CostlibraryService {
  costLibrariesArray: Array<CostLibraryDto> = [];

  getAllCostLibraries(): Observable<CostLibraryDto[]> {
    return of(this.getMockCostLibraries());
  }

  private getMockCostLibraries() {
    if (this.costLibrariesArray.length <= 0) {
      let sampleItems: CostLibraryDto = { id: '0', name: 'Sample Cost Library Test' };

      this.costLibrariesArray.push(sampleItems);
    }
    return this.costLibrariesArray;
  }

  createCostLibrary(costLibrary: CostLibraryDto): Observable<CostLibraryDto> {
    return of(this.createMockCostLibrary(costLibrary));
  }

  private createMockCostLibrary(costLibrary: CostLibraryDto) {
    this.costLibrariesArray.push(costLibrary);
    return costLibrary;
  }
}
