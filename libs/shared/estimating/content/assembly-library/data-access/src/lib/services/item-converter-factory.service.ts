import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ItemLibraryConverterService } from './item-library-converter.service';
import { TopazLibraryConverterService } from './topaz-library-converter.service';
import { TopazAssemblyItemConverterService } from './topaz-assembly-item-converter.service';
import { WorkbenchAssemblyItemConverterService } from './workbbench-assembly-item-converter.service';
import { AssemblyItemUi } from '@hcworkspace/shared/estimating/content/assembly-library/model';

@Injectable()
export class ItemConverterFactoryService {
  constructor(
    private itemLibraryConverterService: ItemLibraryConverterService,
    private topazLibraryConverterService: TopazLibraryConverterService,
    private topazAssemblyItemConverterService: TopazAssemblyItemConverterService,
    private workbenchAssemblyItemConverterService: WorkbenchAssemblyItemConverterService
  ) {}

  convertItem(providerKey, item): AssemblyItemUi {
    switch (providerKey) {
      case Catalog.ItemLibrary:
        return this.itemLibraryConverterService.convert(item);
      case Catalog.Assemblies:
        return this.topazAssemblyItemConverterService.convert(item);
      case Catalog.AssemblyLibrary:
        return this.workbenchAssemblyItemConverterService.convert(item);
      default:
        return this.topazLibraryConverterService.convert(item);
    }
  }
}
