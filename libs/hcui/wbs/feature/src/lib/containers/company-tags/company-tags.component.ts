import { Component, Inject, Signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CompanyTagsGridConfig } from './configuration/company-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { cloneDeep } from 'lodash';
import { MEPGridOptions, RowMove } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { Observable, of, lastValueFrom } from 'rxjs';
import { map, take } from 'rxjs/operators';
import {
  computeBottomBoundaryOrderKey,
  computeMidpointOrderKey,
  computeTopBoundaryOrderKey,
  materializeSequentialBaseline,
  sortNodesByOrderKey,
  WbsNode,
} from '@hcworkspace/hcui/wbs/model';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WbsTagsService } from '../../services/wbs-tags.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../wbs-flags';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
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
  @ViewChild("wbsTagsGrid") private wbsTagsGrid: WbsTagsGridComponent;

  gridOptions: MEPGridOptions;
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);
  readonly reorderEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_WbsTagOrdering);

  wbsNodes: WbsNode[];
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

    this.wbsFacade.wbsNodes$.pipe(takeUntilDestroyed()).subscribe((wbsNodes) => {
      this.wbsNodes = cloneDeep(wbsNodes);
    });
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
   * Handles a completed drag-to-reorder move. Computes the ONE moved tag's new `orderKey` as the midpoint
   * (or top/bottom boundary value) between its new neighbors and persists only that single node - no
   * sibling's `orderKey` is shifted (AC1, AC2). If the category has never had an `orderKey` assigned, a
   * whole-number decimal baseline is materialized for every tag first (A9) and persisted alongside the move.
   * No success toast is shown on a successful reorder (AC1).
   */
  onRowMoved(rowMove: RowMove) {
    const currentNodes = sortNodesByOrderKey(cloneDeep(this.wbsNodes ?? []));
    let materializedSiblings: WbsNode[] = [];

    if (currentNodes.length > 0 && currentNodes.every((node) => node.orderKey == null)) {
      materializeSequentialBaseline(currentNodes);
      materializedSiblings = currentNodes;
    }

    const movedNode = currentNodes.find((node) => node.id === rowMove.itemToMove?.id);
    if (movedNode == null) {
      return;
    }

    const lowerNode =
      rowMove.lowerBoundKey != null ? currentNodes.find((node) => node.id === rowMove.lowerBoundKey) : null;
    const upperNode =
      rowMove.upperBoundKey != null ? currentNodes.find((node) => node.id === rowMove.upperBoundKey) : null;

    if (lowerNode != null && upperNode != null) {
      movedNode.orderKey = computeMidpointOrderKey(lowerNode.orderKey, upperNode.orderKey);
    } else if (lowerNode == null && upperNode != null) {
      movedNode.orderKey = computeTopBoundaryOrderKey(upperNode.orderKey);
    } else if (lowerNode != null && upperNode == null) {
      movedNode.orderKey = computeBottomBoundaryOrderKey(lowerNode.orderKey);
    } else {
      movedNode.orderKey = 1;
    }

    const nodesToPersist =
      materializedSiblings.length > 0
        ? materializedSiblings.filter((node) => node.id !== movedNode.id).concat(movedNode)
        : [movedNode];

    this.wbsFacade.bulkUpdateNodes(nodesToPersist, this.categoryDetails.forestId, this.categoryDetails.id, true);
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
