import { Component, Input, ViewChild } from '@angular/core';
import { JobTransformationDerivedValueModel, JobTransformationDerivedHeaderModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { DxDataGridComponent } from 'devextreme-angular';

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
    <dxo-scrolling mode="infinite"></dxo-scrolling>
    <dxo-sorting mode="none"></dxo-sorting>

    <dxi-column [width]="270" caption="{{ t('derivedValue') }}" dataField="derivedValueName" cellTemplate="derivedValueTemplate"></dxi-column>
    
    <div *dxTemplate="let cell of 'derivedValueTemplate'">
      {{cell.data.derivedValue}}
      <div class="imported-header">
        {{cell.data.derivedValueName}} <br>
        <span class="imported-header-value">{{cell.data.derivedSampleValue}}</span>
        <span class="imported-header-move">
          <i id="moveValueItem{{cell.data.id}}" 
            class="modus-icons more-items-icon" 
            aria-hidden="true"
            (click)="onMoreItemsClick(cell)">
            more_vertical
          </i>
          <dx-popover [wrapperAttr]="{ class: 'move-wrapper'}" target="{{ popoverTarget }}" [(visible)]="popoverVisible">
              <div>
                <dx-button
                  id="editClassificationMoveBtn"
                  class="move-btn"
                  text="{{t('moveValue')}}"
                  stylingMode="contained"
                  type="normal"
                  icon="/assets/images/move.svg"
                  (click)="onMoveRequest()"
                  >
                </dx-button>
            </div>
          </dx-popover>
        </span>
      </div>
    </div>
  </dx-data-grid>
  <dx-popup id="moverequestPopup" [position]="'top'" [width]="360" [height]="'auto'" [maxHeight]="600"
    [dragEnabled]="false" [showTitle]="true" [title]="t('moveDerivedValue')" [visible]="moveRequestPopupFlag"
    (onHiding)="onMoveRequestDialogClose()">
    <dx-scroll-view class="scroll-view">
      <div class="move-request">
        <div class="move-request-source">{{moveRequestSelectedSource}}</div>
          <div class="moveTo">
            <label>{{t('moveTo')}}<span class="mandatory-field">*</span></label>
            <ng-select id="moveToSelect" class="move-to" [items]="moveToItems" bindLabel="derivedHeaderName" bindValue="derivedHeaderName"
              [multiple]="false" [clearable]="false" [searchable]="true" placeholder="{{t('select')}}"
              [appendTo]="'body'" [(ngModel)]="selectedMoveTo" ngDefaultControl>
            </ng-select>
          </div>

          <div class="move-request-footer">
            <div>
              <dx-button id="moveRequestCancelBtn" class="cancel-btn" stylingMode="outlined" type="default"
                text="{{t('cancel')}}" (click)="onMoveRequestDialogClose()">
              </dx-button>
            </div>
            <div>
              <dx-button id="moveRequestSubmitBtn" class="submit-btn" stylingMode="contained" type="default"
                text="{{t('move')}}" (click)="onSubmitMoveRequest()" [disabled]="!selectedMoveTo">
              </dx-button>
            </div>
          </div>
      </div>
    </dx-scroll-view>
  </dx-popup>
</div>
  `,
})

export class DerivedValueGridComponent {
  @Input() derivedValue:JobTransformationDerivedValueModel[];
  @Input() derivedHeader:JobTransformationDerivedHeaderModel[];
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  readonly translationBaseSelector = 'jobManagement';
  public moveToItems = [];
  public popoverVisible: boolean = false;
  public moveRequestPopupFlag: boolean = false;
  public moveRequestSelectedSource: string;
  public selectedMoveTo: string;
  public popoverTarget: string;
  public selectedRow;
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

  public onMoreItemsClick(data){
    this.selectedRow = data;
    this.popoverTarget = `#moveValueItem${this.selectedRow?.data?.id}`;
    this.popoverVisible = !this.popoverVisible;
  }

  public onMoveRequest() {
    this.popoverVisible = !this.popoverVisible;
    this.moveToItems = this.derivedHeader;
    this.moveRequestSelectedSource = this.selectedRow?.data?.derivedValueName;
    this.moveRequestPopupFlag = true;
  }

  public onMoveRequestDialogClose() {
    this.moveRequestPopupFlag = false;
  }

  public onSubmitMoveRequest() {
    let idx = this.derivedHeader.findIndex(r=>r.derivedHeaderName === this.selectedMoveTo);
    let idy = this.derivedValue.findIndex(r=>r.id === this.selectedRow?.data?.id);
    const element = this.derivedValue.splice(idy, 1)[0];
    this.derivedValue.splice(idx, 0, element);
    this.moveRequestPopupFlag = false;
    this.selectedMoveTo = null;
    this.dataGrid.instance.refresh();
  }
}
