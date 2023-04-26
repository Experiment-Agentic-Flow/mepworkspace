import { Component, Input } from '@angular/core';
import { JobTransformationDerivedUomModel } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-derived-uom-grid',
  template: `
    <div *transloco="let t; read: translationBaseSelector">
      <dx-data-grid
      id="jobTransformDerivedUom"
      [dataSource]="derivedUom"
      [remoteOperations]="false"
      [allowColumnReordering]="false"
      [rowAlternationEnabled]="false"
      [showRowLines]="false"
      [showColumnLines]="false"
      [hoverStateEnabled]="true"
      [columnMinWidth]="100"
      [showBorders]="true"
    >
        <dxo-row-dragging [allowReordering]="true" [onReorder]="onReorderDerivedUom" [showDragIcons]="true"></dxo-row-dragging>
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
          caption="{{ t('derivedUom') }}"
          dataField="derivedUomName"
          cellTemplate="derivedUomTemplate"
        ></dxi-column>
        <div *dxTemplate="let cell of 'derivedUomTemplate'">
          {{cell.data.derivedUom}}
          <div class="imported-header">
            {{cell.data.derivedUomName}} <br>
            <span class="imported-header-value">{{cell.data.derivedUomValue}}</span>
          </div>
        </div>
      </dx-data-grid>
    </div>
  `,
})

export class DerivedUomGridComponent {
  @Input() derivedUom:JobTransformationDerivedUomModel[];
  readonly translationBaseSelector = 'jobManagement';
  constructor() {
    this.onReorderDerivedUom = this.onReorderDerivedUom.bind(this);
  }

  public onReorderDerivedUom(e) {
    const visibleRows = e.component.getVisibleRows();
    const toIndex = this.derivedUom.findIndex((item) => item?.id === visibleRows[e.toIndex].data.id);
    const fromIndex = this.derivedUom.findIndex((item) => item.id === e.itemData.id);

    this.derivedUom.splice(fromIndex, 1);
    this.derivedUom.splice(toIndex, 0, e.itemData);
  }
}
