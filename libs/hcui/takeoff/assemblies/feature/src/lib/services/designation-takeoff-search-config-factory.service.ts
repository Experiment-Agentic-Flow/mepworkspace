import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';

@Injectable({
  providedIn: 'root',
})
export class DesignationTakeoffSearchConfigFactoryService {
  readonly unsubscribe$ = new Subject<void>();
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private workbenchAssembliesApi: WorkbenchAssembliesApi) {
    this.searchProviderConfigs$ = this.getDesignationsSearchConfigs();
  }

  getDesignationsSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return this.workbenchAssembliesApi.getDesignationsSearchConfig().pipe(
      takeUntil(this.unsubscribe$),
      map((config) => [config])
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
