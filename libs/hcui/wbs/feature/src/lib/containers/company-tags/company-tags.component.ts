import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { Observable, combineLatest, of } from 'rxjs';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [
    WbsTagsGridConfig, 
    WbsTagsGridColumnDefinition,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
})
export class CompanyTagsComponent {
  gridOptions: MEPGridOptions;
  wbsTagsList: { id: string; name: string; forestId: string; treeId: string }[];
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private wbsTagsGridConfig: WbsTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([this.wbsFacade.tagsForCategory$, this.translocoService.selectTranslate('grid.name', {}, this.translationScope)]).pipe(
    takeUntilDestroyed()
    ).subscribe(([tags,_]) => {
      this.isTranslationLoaded$ = of(true);
      this.gridOptions = this.wbsTagsGridConfig.getGridOptions();

      this.wbsTagsList = cloneDeep(
        tags.map((tag) => ({
          id: tag.id,
          name: tag.nodeName,
          forestId: tag.forestId,
          treeId: tag.treeId,
        }))
      );
      this.sortTagsByName(this.wbsTagsList);
      this.gridOptions.dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: this.wbsTagsList,
        }),
      reshapeOnPush: true,
      });
    });
  }

  private sortTagsByName(tagList: { id: string; name: string; forestId: string; treeId: string }[]) {
    tagList.sort((a, b) => a.name.localeCompare(b.name));
  }
}
