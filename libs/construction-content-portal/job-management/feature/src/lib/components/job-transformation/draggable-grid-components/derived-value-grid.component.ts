import { Component, Input } from '@angular/core';
import { JobTransformationDerivedValueModel } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-derived-value-grid',
  template: `
    <div *transloco="let t; read: translationBaseSelector">
      <dx-data-grid
      id="jobTransformDerivedValue"
      [dataSource]="derivedValue"
      [remoteOperations]="false"
      [allowColumnReordering]="false"
      [rowAlternationEnabled]="false"
      [showRowLines]="false"
      [showColumnLines]="false"
      [hoverStateEnabled]="true"
      [columnMinWidth]="100"
      [showBorders]="true"
    >
      <dxo-row-dragging [allowReordering]="true" [onReorder]="onReorderDerivedValue" [showDragIcons]="true"></dxo-row-dragging>
      <dxo-scrolling mode="none"></dxo-scrolling>
      <dxo-sorting mode="none"></dxo-sorting>
      <dxi-column
          [width]="50"
          caption="{{ t('Sno') }}"
          dataField="id"
          alignment = "left"
        ></dxi-column>
      <dxi-column
        [width]="250"
        caption="{{ t('derivedValue') }}"
        dataField="derivedValueName"
        cellTemplate="derivedValueTemplate"
      ></dxi-column>
      <div *dxTemplate="let cell of 'derivedValueTemplate'">
        {{cell.data.derivedValue}}
        <div class="imported-header">
          {{cell.data.derivedValueName}} <br>
          <span class="imported-header-value">{{cell.data.derivedSampleValue}}</span>
        </div>
      </div>
      </dx-data-grid>
    </div>
  `,
})

export class DerivedValueGridComponent {
  @Input() derivedValue:JobTransformationDerivedValueModel[];
  readonly translationBaseSelector = 'jobManagement';
  constructor() {
    this.onReorderDerivedValue = this.onReorderDerivedValue.bind(this);
  }

  public onReorderDerivedValue(e) {
    const visibleRows = e.component.getVisibleRows();
    const toIndex = this.derivedValue.findIndex((item) => item?.id === visibleRows[e.toIndex].data.id);
    const fromIndex = this.derivedValue.findIndex((item) => item.id === e.itemData.id);

    this.derivedValue.splice(fromIndex, 1);
    this.derivedValue.splice(toIndex, 0, e.itemData);
  }
}
