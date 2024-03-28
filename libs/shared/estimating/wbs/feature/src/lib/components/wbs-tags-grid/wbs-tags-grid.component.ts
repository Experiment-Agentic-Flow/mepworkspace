import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable, Subject, map, takeUntil } from 'rxjs';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  MEPGridComponent,
  MEPToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MEPToolbarItem, defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit, OnDestroy {
  @Input() gridOptions: MEPGridOptions;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  private readonly selectedRowsBehavior$ = new BehaviorSubject<
    { id: string; name: string; forestId: string; treeId: string }[]
  >([]);
  readonly unsubscribe$ = new Subject<void>();
  createTagDisabled$ = new BehaviorSubject(false);

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.gridOptions.toolbarOptions = this.getToolbarOptions();
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.toolbarOptions.visible = true;

    this.setupNoDataInfoGraphic();

    this.setCreateTagDisable();

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  private setupNoDataInfoGraphic() {
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translate('wbs.grid.noItems'),
      message: this.translocoService.translate('wbs.grid.noItemsDescription'),
      showOnlyOnInitialLoad: false,
    };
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

  private setCreateTagDisable() {
    this.gridOptions.onEditCanceled = () => this.createTagDisabled$.next(false);
    this.gridOptions.onEditingStart = () => this.createTagDisabled$.next(true);
    this.gridOptions.onSaved = () => this.createTagDisabled$.next(false);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
