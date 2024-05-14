import { Inject, Injectable } from '@angular/core';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { forkJoin, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { MEPColumnOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '../../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class ColumnFactory {
  private translationScope: ProviderScope | undefined;
  static columns = [
    createColumnOptions({
      dataField: 'name',
    }),
    createColumnOptions({
      dataField: 'path'
    }),
  ];

  featureFlag_CT_TrimbleCreatorReplacement = false;

  constructor(
    private stateService: StateService, 
    private translocoService: TranslocoService, 
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
    this.stateService.featureFlag_CT_TrimbleCreatorReplacement$.pipe(take(1)).subscribe(data => {
      this.featureFlag_CT_TrimbleCreatorReplacement = data;
    });
  }

  getColumns(): Observable<MEPColumnOptions[]> {
    const translatedColumns = this.providerColumns.map((column) => {
      return this.translocoService.selectTranslate(`columns.${column.dataField}`, {}, this.translationScope).pipe(
        map((translatedCaption) => ({ ...column, caption: translatedCaption } as MEPColumnOptions)),
        take(1)
      );
    });

    return forkJoin(translatedColumns);
  }

  get providerColumns(): MEPColumnOptions[] {
    // for the moment, the folder path is not returned by the new search feature, so we will only show the name column in this case
    if (this.featureFlag_CT_TrimbleCreatorReplacement)
      return [ColumnFactory.columns[0]];

    return [...ColumnFactory.columns];
  }
}
