import { of } from 'rxjs';
import { CostLibrariesFacade } from './costlibraries.facade';

export class CostLibrariesFacadeStub {
  static provide() {
    return { provide: CostLibrariesFacade, useFactory: () => new CostLibrariesFacadeStub() };
  }

  get allCostlibraries$() {
    return of([]);
  }
  get updatedLibrary$() {
    return of();
  }
  get deletedLibrary$() {
    return of([]);
  }
  get error$() {
    return of('error');
  }
  get loadError$() {
    return of('error');
  }
  get deleteError$() {
    return of('error');
  }
  get updateError$() {
    return of('error');
  }
  get loaded$() {
    return of(true);
  }
  get costlibrariesWithCostCenters$() {
    return of([]);
  }

  updateCostLibrary() {}
  deleteCostLibrary() {}
  loadAll() {}
  clearDeletedLibrary() {}
  clearCostLibraryError() {}
  costLibrariesWithCostCenters() {}
}
