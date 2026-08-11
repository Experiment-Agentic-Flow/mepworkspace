import { Component, Inject, Signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyTagsGridConfig } from './configuration/company-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MEPGridOptions, RowMove } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { Observable, of, lastValueFrom } from 'rxjs';
import { map, take } from 'rxjs/operators';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WbsTagsService } from '../../services/wbs-tags.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
  imports: [CommonModule, WbsTagsGridComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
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
  @ViewChild('wbsTagsGrid') private wbsTagsGrid: WbsTagsGridComponent;

  gridOptions: MEPGridOptions;
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);
  readonly reorderEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus('TruEst_WbsTagOrdering');

  private categoryDetails: { id: string; name: string; treeName: string; forestId: string };

  constructor(
    private companyTagsGridConfig: CompanyTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
    private toastService: MepToastService,
    private wbsTagsService: WbsTagsService,
    private featureFlagsApi: FeatureFlagsApi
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

    this.wbsFacade.selectedCategory$
      .pipe(takeUntilDestroyed())
      .subscribe((selectedCategory) => (this.categoryDetails = selectedCategory));
  }

  private configureDataSource() {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (tag: { id: string; name: string }) => {
        this.wbsTagsService.onSaveTag(tag);
        const success$ = this.wbsTagsService.getTagCreatedSuccess();
        const failure$ = this.wbsTagsService.getTagCreatedFailure();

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
              }));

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

        const success$ = this.wbsTagsService.getTagDeletedSuccess();
        const failure$ = this.wbsTagsService.getTagDeletedFailure();

        return this.wbsTagsService.convertToPromiseForRemove(success$, failure$);
      },
    });
    this.gridOptions.dataSource = dataSource;
  }

  /**
   * Handles a completed drag-to-reorder move. Delegates orderKey computation and persistence to the
   * WbsEffects `reorderTag$` effect (see `WbsActions.reorderTag`), which resolves the moved tag's new
   * neighbors and reuses `bulkUpdateNodes` (isReorder: true) for the backend call. No success toast is
   * shown on a successful reorder (AC1).
   */
  onRowMoved(rowMove: RowMove) {
    this.wbsFacade.reorderTag(
      rowMove.itemToMove?.id,
      rowMove.lowerBoundKey,
      rowMove.upperBoundKey,
      this.categoryDetails.forestId,
      this.categoryDetails.id
    );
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

    this.wbsFacade.tagReorderedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.wbsTagsGrid?.refreshDataSource();
    });
  }
}
