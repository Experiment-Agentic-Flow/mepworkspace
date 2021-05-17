import { Observable } from 'rxjs';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { map, take, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-custom-item-grid',
  templateUrl: './custom-item-grid.component.html',
  styleUrls: ['./custom-item-grid.component.scss'],
})
export class CustomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  isAlive = true;
  @Input() dataSource: DataSource;
  @Input() deselectRow: Observable<boolean>;

  @Output() customItemSelectedEvent = new EventEmitter();

  constructor(private customItemGridConfigFactory: CustomItemGridConfigFactory, private stateService: StateService) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.customItemGridConfigFactory.getGridOptions(viewType);
      this.gridOptions.editing.mode = 'cell';
      this.gridOptions.scrolling.showScrollbar = 'onHover';
      this.gridOptions.remoteOperations = true;
      this.gridOptions.scrolling.rowRenderingMode = 'virtual';
      this.gridOptions.scrolling.mode = 'virtual';
      this.gridOptions.paging.pageSize = 100;
      //!!!this.gridOptions.editing.selectTextOnEditStart = false;
      this.gridOptions.keyboardNavigation.editOnKeyPress = true;
      //!!!this.gridOptions.editSelectHybrid = true;
    });
    this.stateService.userId$
      .pipe(
        take(1),
        map(userId => `custom-item-grid-user-state-${userId}`)
      )
      .subscribe(gridStorageKey => this.gridOptions.stateStoring.storageKey = gridStorageKey);
  }

  ngOnInit() {
    this.gridOptions.dataSource = this.dataSource;
    this.deselectRow.pipe(takeWhile(() => this.isAlive)).subscribe(deselectRow => {
      if (deselectRow) {
        this.mepGrid.dxGrid.instance.deselectAll();
      }
    });
  }

  onCustomItemSelected(eventObject: EstimateLineItem[]) {
    if (eventObject && eventObject[0]) {
      const customItem: EstimateLineItem = eventObject[0];
      this.customItemSelectedEvent.emit(customItem);
    }
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
