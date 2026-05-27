import { of } from 'rxjs';
import { WbsHierarchy } from '../models/viewmodel/wbs-hierarchy';
import { WbsItemDto } from '../models/dto/wbsitem';
import { WbsHierarchyDto } from '../models/dto/wbshierarchy';
import { WbsEstimateIntersectDto } from '../models/dto/wbs-estimate-intersect';
import { WbsLoadSaveService } from './wbs-load-save.service';

// massively simplify setting up unit tests by just using the provide() static method below
export class WbsLoadSaveServiceStub {
  static provide() {
    return { provide: WbsLoadSaveService, useFactory: () => new WbsLoadSaveServiceStub() }
  }

  get wbsItemCreated$() {
    return of(undefined)
  };
  get wbsItemCreateFailed$() {
    return of(undefined)
  };
  get wbsItemUpdated$() {
    return of(undefined)
  };
  get wbsItemUpdateFailed$() {
    return of(undefined)
  };
  get wbsItemDeleted$() {
    return of(undefined)
  };
  get wbsItemDeleteFailed$() {
    return of(undefined)
  };

  get wbsItemIntersectsUpdated$() {
    return of(undefined)
  };
  get wbsItemIntersectsUpdateFailed$() {
    return of(undefined)
  };
  get wbsItemIntersectsDeleted$() {
    return of(undefined)
  };
  get wbsItemIntersectsDeleteFailed$() {
    return of(undefined)
  };

  get wbsTypeUpdated$() {
    return of(undefined)
  };
  get wbsTypeUpdateFailed$() {
    return of(undefined)
  };

  get wbsItemsCreated$() {
    return of(undefined)
  };
  get wbsItemsCreateFailed$() {
    return of(undefined)
  };

  get wbsHierarchyCreated$() {
    return of(undefined)
  };
  get wbsHierarchyCreateFailed$() {
    return of(undefined)
  };

  get wbsHierarchiesCreated$() {
    return of(undefined)
  };
  get wbsHierarchiesCreateFailed$() {
    return of(undefined)
  };

  get wbsHierarchyUpdated$() {
    return of(undefined)
  };
  get wbsHierarchyUpdateFailed$() {
    return of(undefined)
  };
  get wbsHierarchyDeleted$() {
    return of(undefined)
  };
  get wbsHierarchyDeleteFailed$() {
    return of(undefined)
  };

  get wbsItemsImportFailed$() {
    return of(undefined)
  };
  get wbsItemsImported$() {
    return of(undefined)
  };

  get wbsHierarchiesLoadFailed$() {
    return of(undefined)
  };
  get isWbsHierarchiesLoaded$() {
    return of(true)
  };

  getWbsHierarchies() {
    return of([]);
  }
  getWbsTypes() {
    return of([]);
  }
  getWbsItems() {
    return of([]);
  }
  getBareWbsHierarchies() {
    return of([]);
  }
  getWbsHierarchy() {
    return of(WbsHierarchy.createSimpleHierarchy("1"));
  }
  createWbsItem() {}
  createWbsHierarchy() {}
  batchAddWbsItems(items: WbsItemDto[]) {
    return of(items)
  }
  batchAddWbsHierarchies(items:WbsHierarchyDto[]) {
    return of(items)
  }
  updateWbsItem() {}
  updateWbsType() {}
  updateWbsHierarchy() {}
  resetWbsHierarchy() {}
  importItems() {}
  deleteWbsItem() {}
  deleteWbsType() {}
  deleteWbsHierarchy() {}

  clearCreatedWbsHierarchies() {}
  clearCreatedWbsHierarchy() {}
  clearUpdatedWbsHierarchy() {}
  clearDeletedWbsHierarchy() {}

  clearCreateWbsHierarchiesFailed() {}
  clearCreateWbsHierarchyFailed() {}
  clearUpdateWbsHierarchyFailed() {}
  clearDeleteWbsHierarchyFailed() {}

  clearUpdatedWbsType() {}
  clearUpdateWbsTypeFailed() {}

  clearCreatedWbsItems() {}
  clearCreatedWbsItem() {}
  clearUpdatedWbsItem() {}
  clearDeletedWbsItem() {}

  clearCreateWbsItemFailed() {}
  clearCreateWbsItemsFailed() {}
  clearUpdateWbsItemFailed() {}
  clearDeleteWbsItemFailed() {}

  clearImportedItems() {}
  clearImportItemsFailed() {}

  clearLoadHierarchyFailed() {}

  getAllWbsEstimateIntersects(estimateId: string) {
    return of([]);
  }

  addOrUpdateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) {
    return of([]);
  }

  //updateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) { return of([]); }

  deleteWbsEstimateIntersects(records: WbsEstimateIntersectDto[]) {
    return of([]);
  }

  deleteIntersectsByEstimate(estimateId: string) {
    return of(true);
  }

  restoreIntersectsByEstimate(estimateId: string) {
    return of([]);
  }
}
