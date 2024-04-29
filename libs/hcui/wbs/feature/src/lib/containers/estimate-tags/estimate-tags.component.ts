import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateTagsGridConfig } from './configuration/estimate-tags-grid-config';
import {
  WbsTagsGridColumnDefinition,
  WbsTagsGridComponent,
  featureScopeFactory,
  featureScopeName,
} from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Observer, filter, lastValueFrom, map, of, raceWith, take } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsTagsService } from '../../services/wbs-tags.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-estimate-tags',
  templateUrl: './estimate-tags.component.html',
  styleUrls: ['./estimate-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [
    EstimateTagsGridConfig,
    WbsTagsGridColumnDefinition,
    WbsTagsService,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class EstimateTagsComponent {
  gridOptions: MEPGridOptions;
  categoryDetails: { id: string; name: string; treeName: string; forestId: string };
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private estimateTagsGridConfig: EstimateTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    private wbsTagsService: WbsTagsService,
    private toastService: MepToastService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[]
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    this.translocoService
      .selectTranslate('grid.name', {}, this.translationScope)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.isTranslationLoaded$ = of(true);
        this.gridOptions = this.estimateTagsGridConfig.getGridOptions();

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
        const success$ = this.getTagCreatedSuccess();
        const failure$ = this.getTagCreatedFailure();

        return this.wbsTagsService.convertToPromise(success$, failure$);
      },
      load: () => {
        return lastValueFrom(
          this.wbsFacade.wbsNodes$.pipe(
            take(1),
            map((nodes) => nodes.filter((node) => node.treeId === this.categoryDetails.id)),
            map((customerWbsNodes) => {
              const tags: { id: string; name: string; forestId: string; treeId: string }[] = customerWbsNodes.map(
                (tag) => ({
                  id: tag.id,
                  name: tag.nodeName,
                  forestId: tag.forestId,
                  treeId: tag.treeId,
                })
              );

              this.wbsTagsService.sortTagsByName(tags);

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

        const success$ = this.getTagDeletedSuccess();
        const failure$ = this.getTagDeletedFailure();

        return this.wbsTagsService.convertToPromiseForRemove(success$, failure$);
      },
    });
    this.gridOptions.dataSource = dataSource;
  }

  sortTagsByName(tagList: { id: string; name: string; forestId: string; treeId: string }[]) {
    tagList.sort((a, b) => a.name.localeCompare(b.name));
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

  getTagCreatedSuccess() {
    return this.wbsFacade.tagCreatedSuccess$.pipe(filter((item) => !!item));
  }

  getTagCreatedFailure() {
    return this.wbsFacade.tagCreatedFailure$.pipe(filter((item) => !!item));
  }

  getTagDeletedSuccess() {
    return this.wbsFacade.tagDeletedSuccess$.pipe(filter((tagId) => !!tagId));
  }

  getTagDeletedFailure() {
    return this.wbsFacade.tagDeletedFailure$.pipe(filter((tagId) => !!tagId));
  }
}
