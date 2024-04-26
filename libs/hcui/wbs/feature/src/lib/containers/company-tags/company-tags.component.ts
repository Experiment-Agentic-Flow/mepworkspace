import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyTagsGridConfig } from './configuration/company-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { Observable, of, Observer, lastValueFrom } from 'rxjs';
import { filter, map, raceWith, take } from 'rxjs/operators';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WbsTagsService } from '../../services/wbs-tags.service';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [
    CompanyTagsGridConfig,
    WbsTagsGridColumnDefinition,
    WbsTagsService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class CompanyTagsComponent {
  gridOptions: MEPGridOptions;
  categoryDetails: { id: string; name: string; treeName: string; forestId: string };
  defaultTagsCopies: WbsNode[];
  deletedWbsNodes: WbsNode[] = [];
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  wbsNodes: WbsNode[];

  constructor(
    private companyTagsGridConfig: CompanyTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
    private toastService: MepToastService,
    private wbsTagsService: WbsTagsService,
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    this.translocoService
      .selectTranslate('grid.name', {}, this.translationScope)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.companyTagsGridConfig.getGridOptions();
        this.configureDataSource();
      });

    this.handleSuccessEvents();

    this.wbsFacade.defaultNodeCopies$.pipe(takeUntilDestroyed()).subscribe((defaultNodeCopies) => {
      this.defaultTagsCopies = cloneDeep(defaultNodeCopies);
    });

    this.wbsFacade.deletedWbsNodes$.pipe(takeUntilDestroyed()).subscribe((deletedWbsNodes) => {
      this.deletedWbsNodes = cloneDeep(deletedWbsNodes);
    });

    this.wbsFacade.selectedCategory$
      .pipe(takeUntilDestroyed())
      .subscribe((selectedCategory) => (this.categoryDetails = selectedCategory));

    this.wbsFacade.wbsNodes$.pipe(takeUntilDestroyed()).subscribe((wbsNodes) => {
      this.wbsNodes = cloneDeep(wbsNodes);
    });
  }

  private configureDataSource() {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (tag: { id: string; name: string }) => {
        this.wbsTagsService.onSaveTag(tag);
        const success$ = this.wbsFacade.tagCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.wbsFacade.tagCreatedFailure$.pipe(filter((item) => !!item));

        return this.wbsTagsService.convertToPromise(success$, failure$);
      },
      load: () => {
        return lastValueFrom(
          this.wbsFacade.wbsNodes$.pipe(
            take(1),
            map((customerWbsNodes) => {
              const tags = customerWbsNodes.map((tag) => ({
                  id: tag.id,
                  name: tag.nodeName,
                  forestId: tag.forestId,
                  treeId: tag.treeId,
                })
              );

              this.sortTagsByName(tags);

              return {
                data: tags,
                totalCount: tags.length,
              };
            })
          )
        );
      },
      remove: (tagId: string) => {
        this.wbsTagsService.onDeleteTag(tagId);

        const success$ = this.wbsFacade.tagDeletedSuccess$.pipe(filter((tagId) => !!tagId));
        const failure$ = this.wbsFacade.tagDeletedFailure$.pipe(filter((tagId) => !!tagId));

        return this.wbsTagsService.convertToPromiseForRemove(success$, failure$);
      },
    });
    this.gridOptions.dataSource = dataSource;
  }

  private handleSuccessEvents() {
    this.wbsFacade.tagCreatedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('workBreakdownStructure.workBreakdownData.addTagSuccess')
      );
    });

    this.wbsFacade.tagDeletedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('workBreakdownStructure.workBreakdownData.deleteTagSuccess')
      );
    });
  }

  private sortTagsByName(tagList: { id: string; name: string; forestId: string; treeId: string }[]) {
    tagList.sort((a, b) => a.name.localeCompare(b.name));
  }
}
