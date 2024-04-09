import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory, featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { Observable, combineLatest, of, Observer, lastValueFrom } from 'rxjs';
import { filter, map, raceWith, take } from 'rxjs/operators';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import CustomStore from 'devextreme/data/custom_store';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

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
  categoryDetails: { id: string; name: string; treeName: string; forestId: string };
  defaultTagsCopies: WbsNode[];
  deletedWbsNodes: WbsNode[] = [];
  wbsTagsList: { id: string; name: string; forestId: string; treeId: string }[];
  translationScope: ProviderScope;
  isTranslationLoaded$: Observable<boolean> = of(false);

  constructor(
    private wbsTagsGridConfig: WbsTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
    private toastService: MepToastService
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);

    combineLatest([this.wbsFacade.tagsForCategory$, this.translocoService.selectTranslate('grid.name', {}, this.translationScope)]).pipe(
      takeUntilDestroyed()
      ).subscribe(([tags,_]) => {
        this.isTranslationLoaded$ = of(true);
    this.gridOptions = this.wbsTagsGridConfig.getGridOptions();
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
  }

  onSaveTag(tag: { name: string }) {
    let newTag: WbsNode = {
      id: Guid.create().toString(),
      nodeName: tag.name,
      forestId: this.categoryDetails.forestId,
      treeId: this.categoryDetails.id,
      deleted: false,
    };

    //Check if the node being inserted was either a deleted customer node or a deleted default node.
    //If it is then it is a node to be reactivated so set it to deleted=false otherwise it is a completely new node.
    const nodeForReactivation =
      this.deletedWbsNodes.find((node) => node.nodeName === newTag.nodeName && node.treeId === newTag.treeId) ||
      this.defaultTagsCopies.find(
        (node) => node.nodeName === newTag.nodeName && node.deleted === true && node.treeId === newTag.treeId
      );
    if (nodeForReactivation != null) {
      newTag = nodeForReactivation;
      newTag.deleted = false;
    }
    this.wbsFacade.bulkUpdateNodes([newTag], this.categoryDetails.forestId, this.categoryDetails.id);
  }

  private configureDataSource() {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (tag: { id: string, name: string}) => {
        this.onSaveTag(tag);
        const success$ = this.wbsFacade.tagCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.wbsFacade.tagCreatedFailure$.pipe(filter((item) => !!item));

        return this.convertToPromise(success$, failure$);
      },
      load: () => {
        return lastValueFrom(
          this.wbsFacade.wbsNodes$.pipe(
            take(1),
            map((customerWbsNodes) => {
              const tags: { id: string; name: string; forestId: string; treeId: string }[] = cloneDeep(
                customerWbsNodes.map((tag) => ({
                  id: tag.id,
                  name: tag.nodeName,
                  forestId: tag.forestId,
                  treeId: tag.treeId,
                }))
              );
              this.sortTagsByName(tags);

              return {
                data: tags,
                totalCount: tags.length,
              }
            })
          )
        );
      },
    });
    this.gridOptions.dataSource = dataSource;
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const observer: Observer<any> = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }

  private handleSuccessEvents() {
    this.wbsFacade.tagCreatedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.success(
        this.translocoService.translate('workBreakdownStructure.workBreakdownData.addTagSuccess')
      );
    });
  }

  private sortTagsByName(tagList: { id: string; name: string; forestId: string; treeId: string }[]) {
    tagList.sort((a, b) => a.name.localeCompare(b.name));
  }
}
