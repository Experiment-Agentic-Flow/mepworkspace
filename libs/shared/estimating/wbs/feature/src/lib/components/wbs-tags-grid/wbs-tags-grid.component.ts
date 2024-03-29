import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable, Subject, map, takeUntil } from 'rxjs';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  MEPGridComponent,
  MEPToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() gridOptions: MEPGridOptions;
  @Input() refreshGrid: boolean;
  @Output() onSaveTag: EventEmitter<{ id: string; name: string }> = new EventEmitter<{
    id: string;
    name: string;
    forestId: string;
    treeId: string;
  }>();
  private readonly selectedRowsBehavior$ = new BehaviorSubject<{ id: string; name: string }[]>([]);
  private readonly unsubscribe$ = new Subject<void>();
  private readonly createTagDisabled$ = new BehaviorSubject(false);

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.setGridOptions();
  }

  ngOnChanges(changes: SimpleChanges) {
    // if(changes['refreshGrid'].currentValue as boolean === true) {
    //   this.mepGrid.dxGrid?.instance.refresh();
    // }
  }

  onSelectionChanged(e) {
    this.selectedRowsBehavior$.next(e.selectedRowsData || []);
  }

  onSavingTag(event) {
    if (event.changes.length === 0) {
      event.cancel = true;
      return;
    }

    if (event.changes[0].type !== 'remove') {
      this.onSaveTag.emit({ id: event.changes[0].key, name: event.changes[0].data.name });
      this.mepGrid.dxGrid?.instance.refresh();
    }
  }

  onSaved(event) {
    this.createTagDisabled$.next(false);
    // const dxGridInstance = this.mepGrid.dxGrid.instance;
    // //clear row selection after a row is updated
    // if (event.changes[0].type === 'update') {
    //   dxGridInstance.clearSelection();
    // }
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

  private getToolbarOptions() {
    const toolBarOptions: MEPToolbarOptions = {
      visible: true,
      elementAttr: { id: 'wbsGridToolbar' },
      items: [
        {
          ...defaultDeleteToolbarItem,
          id: 'deleteEstimate',
          disableItem$: this.selectedRowsBehavior$.pipe(
            map((rows: { id: string; name: string; forestId: string; treeId: string }[]) => {
              return !(rows.length > 0);
            })
          ),
          tooltipText$: this.deleteTooltip(),
        },
        {
          ...defaultCreateToolbarItem,
          id: 'createWbsTag',
          text: this.translocoService.translate('wbs.grid.toolbar.createTag'),
          disableItem$: this.createTagDisabled$,
          itemClicked: (action: MEPToolbarItem) => {
            this.mepGrid?.dxGrid?.instance.addRow();
          },
        },
      ],
      showColumnPicker: false,
      showColumnGrouping: false,
    };
    return toolBarOptions;
  }

  private setGridOptions() {
    this.gridOptions.toolbarOptions = this.getToolbarOptions();
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.selection.showRowSelector = true;

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onSaving = (event) => this.onSavingTag(event);

    this.gridOptions.onSaved = (event) => this.onSaved(event);
    this.gridOptions.onEditCanceled = () => this.createTagDisabled$.next(false);
    this.gridOptions.onEditingStart = () => this.createTagDisabled$.next(true);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
