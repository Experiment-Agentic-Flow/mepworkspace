import { GridOptions } from './../../../../../../../../ecui/ui-common/src/lib/components/spreadsheet/grid-options-popup.component';
import { Component, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule, createColumnOptions, createSelectionOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject, Observable, Subject, map, takeUntil } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit, OnDestroy {
  @Input() gridOptions: MEPGridOptions;
  private readonly selectedRowsBehavior$ = new BehaviorSubject<{ id: string; name: string; forestId: string; treeId: string }[]>([]);
  readonly unsubscribe$ = new Subject<void>();

  constructor(private translocoService: TranslocoService) { }

  ngOnInit() {
    this.gridOptions.selection.showRowSelector = true;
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

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onSelectionChanged(e) {
    this.selectedRowsBehavior$.next(e.selectedRowsData || []);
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
