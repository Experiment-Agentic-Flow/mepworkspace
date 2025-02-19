import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ItemLibraryConverterService } from './item-library-converter.service';
import { TopazLibraryConverterService } from './topaz-library-converter.service';
import { TopazAssemblyItemConverterService } from './topaz-assembly-converter.service';

@Injectable()
export class ItemConverterFactoryService {
  constructor(
    private itemLibraryConverterService: ItemLibraryConverterService,
    private topazLibraryConverterService: TopazLibraryConverterService,
    private topazAssemblyItemConverterService: TopazAssemblyItemConverterService
  ) {}

  convertItem(providerKey, item) {
    switch (providerKey) {
      case Catalog.ItemLibrary:
        return this.itemLibraryConverterService.convert(item);
      case Catalog.Assemblies:
        return this.topazAssemblyItemConverterService.convert(item);
      case Catalog.AssemblyLibrary:
        return item;
      default:
        return this.topazLibraryConverterService.convert(item);
    }
  }
}
