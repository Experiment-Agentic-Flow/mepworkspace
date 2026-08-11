import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { ColumnChooserConfigModel, InfoModal, SectionModel } from '@hcworkspace/admin-assist-portal/shared/model';

@Component({
  selector: 'mep-column-chooser',
  templateUrl: './column-chooser.component.html',
  styleUrls: ['./column-chooser.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ColumnChooserComponent implements OnInit {
  readonly translationBaseSelector = 'shared';

  @Input() openModalEvent: EventEmitter<{ columnChooserConfig: ColumnChooserConfigModel }> = new EventEmitter();

  isOpen: boolean = false;
  showToolTip: boolean = false;
  sections: Array<SectionModel> = new Array<SectionModel>();
  mepGrid: MEPGridComponent;

  constructor(
    private sharedApiService: SharedApiService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.openModalEvent.subscribe((event) => {
      this.isOpen = true;
      let columns = event.columnChooserConfig.columns;
      let sections = event.columnChooserConfig.sections;
      this.mepGrid = event.columnChooserConfig.mepGrid;

      const visibleColumns = columns
        .filter((column) => column.visible === true)
        .sort((first, second) => first.visibleIndex - second.visibleIndex);
      this.showToolTip = visibleColumns.length <= 1 ? true : false;

      //default section
      this.sections.push({
        id: '0',
        title: 'Selected Items to Display',
        columns: visibleColumns,
        dragAndDropEnabled: true,
        hideSelectAllOption: true,
      } as SectionModel);

      sections.forEach((section) => {
        section = {
          ...section,
          columns: columns
            .filter((column) => column.trueText === section.id)
            .sort((first, second) => first.caption.localeCompare(second.caption)),
          numberOfVisibleColumns: columns.filter((column) => column.trueText === section.id && column.visible).length,
        };

        this.sections.push(section);
      });
    });

    this.sharedApiService.onSubmit$.subscribe((_) => {
      localStorage.removeItem(this.mepGrid.gridOptions.stateStoring.storageKey);
      this.mepGrid.dxGrid.instance.state(null);
      this.mepGrid.dxGrid.instance.refresh();
      this.sections = new Array<SectionModel>();
    });

    this.sharedApiService.onCancel$.subscribe((_) => {
      this.isOpen = true;
    });
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
  }

  selectAll(event: any, sectionId: string) {
    const selectedItemsSection = this.sections[0];
    const currentSection = this.sections.find((section) => section.id === sectionId);
    const checked = (event.detail.target as HTMLInputElement).checked;

    currentSection.columns.map((column) => (column.visible = checked));
    currentSection.numberOfVisibleColumns = checked ? currentSection.columns.length : 0;

    if (checked) {
      selectedItemsSection.columns = Array.from(new Set([...selectedItemsSection.columns, ...currentSection.columns]));
      selectedItemsSection.numberOfVisibleColumns = selectedItemsSection.columns.filter(
        (column) => column.visible
      ).length;

      this.showToolTip = selectedItemsSection.numberOfVisibleColumns <= 1;
    } else {
      selectedItemsSection.numberOfVisibleColumns = selectedItemsSection.columns.filter(
        (column) => column.visible
      ).length;

      if (selectedItemsSection.numberOfVisibleColumns === 0) {
        event.detail.target.checked = true;

        selectedItemsSection.columns.map((column) => (column.visible = true));
      } else {
        selectedItemsSection.columns = selectedItemsSection.columns.filter(
          (column) => !currentSection.columns.includes(column)
        );
        this.showToolTip = selectedItemsSection.numberOfVisibleColumns <= 1;
      }
    }
  }

  selectItem(event: any, sectionId: string, name: string) {
    const selectedItemsSection = this.sections[0];
    const currentSection = this.sections.find((section) => section.id === sectionId);
    const currentColumn = currentSection.columns.find((column) => column.name === name) as any;
    const checked = (event.detail.target as HTMLInputElement).checked;

    currentColumn.visible = checked;
    currentSection.numberOfVisibleColumns = currentSection.columns.filter((column) => column.visible).length;

    if (checked) {
      selectedItemsSection.columns.push(currentColumn);
      selectedItemsSection.numberOfVisibleColumns = selectedItemsSection.columns.filter(
        (column) => column.visible
      ).length;
    } else {
      selectedItemsSection.numberOfVisibleColumns = selectedItemsSection.columns.filter(
        (column) => column.visible
      ).length;

      if (selectedItemsSection.numberOfVisibleColumns === 0) {
        event.detail.target.checked = true;
        currentSection.columns.filter((column) => column.name === name).map((column) => (column.visible = true));
      } else {
        selectedItemsSection.columns = selectedItemsSection.columns.filter((column) => column.visible === true);
      }
    }

    this.showToolTip = selectedItemsSection.numberOfVisibleColumns <= 1 ? true : false;
  }

  isSelectAllIndeterminate(section: any): boolean {
    section.numberOfVisibleColumns = section.columns.filter((column) => column.visible).length;

    return section.numberOfVisibleColumns > 0 && section.numberOfVisibleColumns < section.columns.length;
  }

  onResetClick() {
    this.isOpen = false;

    let infoModal = new InfoModal();
    infoModal = {
      ...infoModal,
      title: this.translocoService.translate(`${this.translationBaseSelector}.infoModal.title`),
      subtitle: this.translocoService.translate(`${this.translationBaseSelector}.infoModal.subtitle`),
      primaryBtnText: this.translocoService.translate(`${this.translationBaseSelector}.infoModal.confirmBtn`),
    } as InfoModal;

    this.sharedApiService.showModal(infoModal);
  }

  onSubmitClick() {
    let distinctColumns = Array.from(
      new Set<dxDataGridColumn>(this.sections.reduce((previous, section) => previous.concat(section.columns), []))
    ).map((column) => {
      const { visibleIndex, ...cleanedColumn } = column;

      return cleanedColumn;
    });

    const storeKey = this.mepGrid.gridOptions.stateStoring.storageKey;
    const fixedColumns = this.mepGrid.dxGrid.columns.filter((column) => column.fixed === true);
    const newColumns = [...fixedColumns, ...distinctColumns] as any;

    this.mepGrid.dxGrid.instance.beginUpdate();
    newColumns.forEach((column, index) => {
      this.mepGrid.dxGrid.instance.columnOption(column.name, 'visible', column.visible);
      this.mepGrid.dxGrid.instance.columnOption(column.name, 'visibleIndex', index);
    });
    this.mepGrid.dxGrid.instance.endUpdate();

    let state: any = JSON.parse(localStorage.getItem(storeKey));
    state.columns = newColumns;
    localStorage.setItem(storeKey, JSON.stringify(state));

    this.isOpen = false;
    this.sections = new Array<SectionModel>();
  }

  onPanelCloseClicked() {
    this.isOpen = false;
    this.sections = new Array<SectionModel>();
  }
}
