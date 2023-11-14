import { AfterViewInit, Directive, Input } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { MEPGridOptions } from '../options/grid-options';

/**
 * MEPGridOptionsDirective provides the underlying dx-data-grid with the specified configuration options.
 **/
@Directive({
  selector: '[mepGridOptions]',
})
export class MEPGridOptionsDirective implements AfterViewInit {
  @Input('mepGridOptions') options: MEPGridOptions;

  constructor(private host: DxDataGridComponent) {}

  ngAfterViewInit() {
    if (!this.options.stateStoring.customLoad || !this.options.stateStoring.customSave) {
      this.options.stateStoring.customLoad = this.customLoad;
      this.options.stateStoring.customSave = this.customSave;
    }
    (this.options.stateStoring as any).ignoreColumnOptionNames = [];

    if (this.options.editing?.mode === 'cell') {
      this.host.instance.on('editorPreparing', this.onEditorPreparing);
    }

    this.host.instance.option(this.options);
  }

  customLoad = () => {
    const gridState = JSON.parse(localStorage.getItem(this.options.stateStoring.storageKey));
    const storedColumns = (gridState?.columns?.map((column) => column.dataField) as string[]) || [];
    if (
      gridState &&
      this.options.columns.length === storedColumns.length &&
      this.options.columns
        .map((c) => c.dataField)
        .every((column) => storedColumns.find((storedColumn) => storedColumn === column))
    ) {
      delete gridState.pageIndex;
      return gridState;
    } else {
      return undefined;
    }
  };

  customSave = (state: { selectedRowKeys: string[]; searchText: string; pageIndex: number }) => {
    delete state.selectedRowKeys;
    delete state.searchText;
    delete state.pageIndex;
    localStorage.setItem(this.options.stateStoring.storageKey, JSON.stringify(state));
  };

  onEditorPreparing = (evt) => {
    if (evt.parentType === 'dataRow') {
      evt.editorOptions.onFocusOut = function (_: any) {
        if (evt.component.hasEditData()) {
          evt.component.saveEditData();
        }
      };
    }
  };
}
