import { Component, Input } from '@angular/core';
import { JobTransformationDerivedHeaderModel } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-derived-header-grid',
  template: `
    <div *transloco="let t; read: translationBaseSelector">
      <dx-data-grid
      id="jobTransformDerivedHeader"
      [dataSource]="derivedHeader"
      [remoteOperations]="false"
      [allowColumnReordering]="false"
      [rowAlternationEnabled]="false"
      [showRowLines]="false"
      [showColumnLines]="false"
      [hoverStateEnabled]="true"
      [columnMinWidth]="100"
      [showBorders]="true"
      >
        <dxo-row-dragging [allowReordering]="true" [onReorder]="onReorderDerivedHeader" [showDragIcons]="true"></dxo-row-dragging>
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
          caption="{{ t('derivedHeader') }}"
          dataField="derivedHeaderName"
          cellTemplate="derivedHeaderTemplate"
        ></dxi-column>
        <div *dxTemplate="let cell of 'derivedHeaderTemplate'">
          <div class="imported-header">
            {{cell.data.derivedHeaderName}} <br>
            <span class="imported-header-value">{{cell.data.derivedHeaderValue}}</span>
          </div>
        </div>
      </dx-data-grid>
    </div>
  `,
})

export class DerivedHeaderGridComponent {
  @Input() derivedHeader:JobTransformationDerivedHeaderModel[];
  readonly translationBaseSelector = 'jobManagement';
  constructor() {
    this.onReorderDerivedHeader = this.onReorderDerivedHeader.bind(this);
  }

  public onReorderDerivedHeader(e) {
    const visibleRows = e.component.getVisibleRows();
    const toIndex = this.derivedHeader.findIndex((item) => item?.id === visibleRows[e.toIndex].data.id);
    const fromIndex = this.derivedHeader.findIndex((item) => item.id === e.itemData.id);

    this.derivedHeader.splice(fromIndex, 1);
    this.derivedHeader.splice(toIndex, 0, e.itemData);
  }
}