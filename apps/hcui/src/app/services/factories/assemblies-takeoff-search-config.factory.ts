import { Injectable } from '@angular/core';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesTakeoffSearchConfigFactory {
  constructor(private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory) {}

  getSearchConfigs() {
    return this.topazAssembliesSearchConfigFactory.getSearchConfig().pipe(map((config) => [config]));
  }
}
