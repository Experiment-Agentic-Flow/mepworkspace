import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { SectionModel } from "../../models/section.model";
import { dxDataGridColumn } from "devextreme/ui/data_grid";
import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";

@Component({
  selector: 'mep-column-chooser',
  templateUrl: './column-chooser.modal.html',
  styleUrls: ['./column-chooser.modal.scss'],
  standalone: false
})
export class ColumnChooserComponent implements OnInit {
  readonly translationBaseSelector = 'shared.columnChooser';

  @Input() openModalEvent:EventEmitter<{ sections: Array<SectionModel>; columns: Array<dxDataGridColumn> }> = new EventEmitter();
  @Output() resetEvent = new EventEmitter();
  @Output() submitEvent:EventEmitter<{ columns: Array<dxDataGridColumn> }> = new EventEmitter();

  isOpen: boolean = false;
  showToolTip: boolean = false;
  sections: Array<SectionModel> = new Array<SectionModel>();

  ngOnInit(): void {
    this.openModalEvent.subscribe((event) => {
      this.isOpen = true;

      const visibleColumns = event.columns.filter((column) => column.visible === true).sort((first, second) => first.visibleIndex - second.visibleIndex);
      this.showToolTip = visibleColumns.length <= 1 ? true : false;
      
      //default section
      this.sections.push({ id: "0", title: "Selected Items to Display", columns: visibleColumns, hideSelectAllOption: true } as SectionModel); 
  
      event.sections.forEach((section) => { 
        section = {
          ...section,
          columns: event.columns
            .filter((column) => column.trueText === section.id)
            .sort((first, second) => first.caption.localeCompare(second.caption)),
          numberOfVisibleColumns: event.columns.filter((column) => column.trueText === section.id && column.visible).length
        };

        this.sections.push(section);
      });
    });
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
  }

  selectAll(event:any, sectionId: string) {
    const currentSection =  this.sections.find((section) => section.id === sectionId);
    const checked = event.target.checked;

    currentSection.columns.map((column) => column.visible = checked);
    currentSection.numberOfVisibleColumns = checked ? currentSection.columns.length : 0;
  }

  selectItem(event: any, sectionId: string, columnDataField: string) {
    const selectedItemsSection = this.sections[0];
    const currentSection = this.sections.find((section) => section.id === sectionId);

    currentSection.columns.filter((column) => column.dataField === columnDataField).map((column) => column.visible = event.target.checked);
    currentSection.numberOfVisibleColumns = currentSection.columns.filter((column) => column.visible).length;
    selectedItemsSection.numberOfVisibleColumns = selectedItemsSection.columns.filter((column) => column.visible).length;

    this.showToolTip = selectedItemsSection.numberOfVisibleColumns <= 1 ? true : false;

    if (selectedItemsSection.numberOfVisibleColumns === 0) {
      event.target.checked = true;
      currentSection.columns.filter((column) => column.dataField === columnDataField).map((column) => column.visible = true);
    }
  }

  isSelectAllIndeterminate(section: any): boolean {
    section.numberOfVisibleColumns = section.columns.filter((column) => column.visible).length;

    return section.numberOfVisibleColumns > 0 && section.numberOfVisibleColumns < section.columns.length;
  }

  onResetClick() {
    this.isOpen = false;
    this.resetEvent.emit();
  }

  onSubmitClick() {
    let distinctColumns = Array.from(new Set<dxDataGridColumn>(
      this.sections.reduce((previous, section) => previous.concat(section.columns), [])
    )).map((column) => {
      const { visibleIndex, ...cleanedColumn } = column;

      return cleanedColumn;
    });
      
    this.isOpen = false;
    this.submitEvent.emit({ columns: distinctColumns });
  }

  onPanelCloseClicked() {
    this.isOpen = false;
    this.sections = new Array<SectionModel>();
  }
}