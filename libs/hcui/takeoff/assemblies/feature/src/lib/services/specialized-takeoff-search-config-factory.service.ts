import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';

@Injectable({
  providedIn: 'root',
})
export class SpecializedTakeoffSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private workbenchAssembliesApi: WorkbenchAssembliesApi) {
    this.searchProviderConfigs$ = this.getSpecializedSearchConfigs();
  }

  getSpecializedSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return this.workbenchAssembliesApi.getSpecializedAssembliesSearchConfig().pipe(
      takeUntil(this.unsubscribe$),
      map(config => [config])
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
