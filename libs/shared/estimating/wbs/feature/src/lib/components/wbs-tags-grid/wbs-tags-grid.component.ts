import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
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
  private readonly createTagDisabled$ = new BehaviorSubject(false);
  private readonly disableDeleteTag$ = new BehaviorSubject(true);
  private readonly unsubscribe$ = new Subject<void>();
  isCellEditing = false;

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.setGridOptions();
  }

  onEditCanceled(e) {
    this.createTagDisabled$.next(false);
  }

  onEditingStart(e) {
    if (e.data?.id != null) {
      return;
    }
    this.createTagDisabled$.next(true);
    this.disableDeleteTag$.next(true);
    this.isCellEditing = true;
  }

  onSelectionChanged(e) {
    this.disableDeleteTag$.next(this.isCellEditing || !e?.selectedRowsData[0]);
  }

  onSavingTag(event) {
    if (event.changes.length === 0) {
      event.cancel = true;
      return;
    }

    if (event.changes[0].type !== 'remove') {
      this.onSaveTag.emit({ id: event.changes[0].key, name: event.changes[0].data.name });
      this.isCellEditing = false;
    }
  }

  private deleteTooltip(): Observable<string> {
    return this.disableDeleteTag$.pipe(
      takeUntil(this.unsubscribe$),
      map((deleteTagDisabled) =>
      deleteTagDisabled
          ? this.translocoService.translate('workBreakdownStructure.selectTagToDelete')
          : this.translocoService.translate('workBreakdownStructure.deleteTag')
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
          disableItem$: this.disableDeleteTag$,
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
    this.gridOptions.repaintChangesOnly = true;

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onSaving = (event) => this.onSavingTag(event);
    this.gridOptions.onSaved = () => this.createTagDisabled$.next(false);
    this.gridOptions.onEditCanceled = (event) => this.onEditCanceled(event);
    this.gridOptions.onEditingStart = (event) => this.onEditingStart(event);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
