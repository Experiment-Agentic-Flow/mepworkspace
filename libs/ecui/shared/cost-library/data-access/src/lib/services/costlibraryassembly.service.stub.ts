import { of } from 'rxjs';
import { CostLibraryAssemblyService } from './costlibraryassembly.service';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';

export class CostLibraryAssemblyServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: CostLibraryAssemblyService, useFactory: () => new CostLibraryAssemblyServiceStub() };
  }

  getAssemblies() {
    return of([]);
  }
  deleteImage(formData) {
    return of(false);
  }
}
