import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { StateService } from '../../application-services/state.service';
import config from 'devextreme/core/config';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-quantity-takeoff-manager-overview',
  templateUrl: './quantity-takeoff-manager-overview.component.html',
  styleUrls: ['./quantity-takeoff-manager-overview.component.scss'],
  standalone: false
})
export class TakeoffManagerOverviewComponent implements OnInit {
  @ViewChild(TakeoffItemGridComponent, { static: false }) takeoffItemGrid: TakeoffItemGridComponent;
  @Input() resizedGridHeight: number;
  filter: FilterOptions;
  isAddTakeoffItemSliderOpened = false;
  isTakeoffElementButtonClick = false;
  selectedRow: QuantityTakeoffItem;
  @Output() takeoffIdToSelect: EventEmitter<string> = new EventEmitter();
  currentGridState$: Observable<any>;
  groupInfo: string[];
  hiddenColumnsInfo: string[];

  constructor(
    public quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService
  ) {
    config({
      floatingActionButtonConfig: {
        position: {
          my: 'right top',
          at: 'right top',
          offset: '-50 120',
        },
      },
    });
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
    this.stateService.checkApplicationSettingsGroupExists();
  }

  ngOnInit(): void {
    this.stateService.showCreateViewDialog(false);
    this.currentGridState$ = this.quantityTakeoffManagerFacade.getCurrentGridState$;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.resizedGridHeight.currentValue !== changes.resizedGridHeight.previousValue) {
       this.takeoffItemGrid.mepGrid.dxGrid.instance.updateDimensions();
    }
  }

  onAddTakeoffButtonClick(event: { isTakeoffElementButtonClick?: boolean }) {
    if (event?.isTakeoffElementButtonClick) {
      this.isTakeoffElementButtonClick = event.isTakeoffElementButtonClick;
    } else {
      this.isTakeoffElementButtonClick = false;
    }
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff();
  }

  selectedTakeoffIdFromGrid(id: string) {
    this.takeoffIdToSelect.emit(id);
  }

  selectedRowFromGrid(takeoffItem: QuantityTakeoffItem) {
    this.selectedRow = takeoffItem;
  }

  updateHiddenColumnInfo(event: { hiddenColumnInfo?: string[] }) {
    this.hiddenColumnsInfo = event.hiddenColumnInfo;
  }
}
