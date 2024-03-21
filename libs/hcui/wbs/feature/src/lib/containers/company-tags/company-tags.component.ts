import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition, WbsTagsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import * as cloneDeep from 'lodash/cloneDeep';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject, Observable, Subject, map, takeUntil } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-company-tags',
  templateUrl: './company-tags.component.html',
  styleUrls: ['./company-tags.component.scss'],
  standalone: true,
  imports: [CommonModule, WbsTagsGridComponent],
  providers: [WbsTagsGridConfig, WbsTagsGridColumnDefinition],
})
export class CompanyTagsComponent {
  gridOptions: MEPGridOptions;
  wbsTagsList: { id: string; name: string; forestId: string; treeId: string }[];
  private readonly selectedRowsBehavior$ = new BehaviorSubject<{ id: string; name: string; forestId: string; treeId: string }[]>([]);
  readonly unsubscribe$ = new Subject<void>();

  constructor(
    private wbsTagsGridConfig: WbsTagsGridConfig,
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService
  ) {
    this.gridOptions = this.wbsTagsGridConfig.getGridOptions();
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteEstimate',
        disableItem$: this.selectedRowsBehavior$.pipe(map((rows: { id: string; name: string; forestId: string; treeId: string }[]) => {
          return !(rows.length > 0)
         })),
        tooltipText$: this.deleteTooltip(),
      },
    ];

    this.wbsFacade.tagsForCategory$.pipe(takeUntilDestroyed()).subscribe((tags) => {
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
      });
    });
  }

  private sortTagsByName(tagList: { id: string; name: string; forestId: string; treeId: string }[]) {
    tagList.sort((a, b) => a.name.localeCompare(b.name));
  }

  onSelectionChanged(e) {
    this.selectedRowsBehavior$.next(e || {});
  }

  private deleteTooltip(): Observable<string> {
    return this.selectedRowsBehavior$.pipe(
      takeUntil(this.unsubscribe$),
      map((rows: { id: string; name: string; forestId: string; treeId: string }[]) =>
        rows.length > 0
          ? this.translocoService.translate('workBreakdownStructure.deleteTag')
          : this.translocoService.translate('workBreakdownStructure.selectTagToDelete')
      )
    );
  }
}
