import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateWbsTagsGridConfig } from './configuration/estimate-wbs-tags-grid-config';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent, featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-estimate-wbs-tags',
  templateUrl: './estimate-wbs-tags.component.html',
  styleUrls: ['./estimate-wbs-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [
    EstimateWbsTagsGridConfig,
    WbsTagsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class EstimateWbsTagsComponent {
  gridOptions: MEPGridOptions;
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private estimateTagsGridConfig: EstimateWbsTagsGridConfig,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    this.translocoService
      .selectTranslate('grid.name', {}, this.translationScope)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.estimateTagsGridConfig.getGridOptions();
      });

    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [
          { id: '1', name: 'Tag1' },
          { id: '2', name: 'Tag2' },
        ],
      }),
    });
  }
}
