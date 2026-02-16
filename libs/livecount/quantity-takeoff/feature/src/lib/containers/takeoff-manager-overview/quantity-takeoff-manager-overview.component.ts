import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { StateService } from '../../application-services/state.service';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';

@Component({
  selector: 'mep-quantity-takeoff-manager-overview',
  templateUrl: './quantity-takeoff-manager-overview.component.html',
  styleUrls: ['./quantity-takeoff-manager-overview.component.scss'],
  standalone: false,
})
export class TakeoffManagerOverviewComponent implements OnInit, OnDestroy {
  @ViewChild(TakeoffItemGridComponent, { static: false }) takeoffItemGrid: TakeoffItemGridComponent;
  @Input() resizedGridHeight: number;
  filter: FilterOptions;
  @Output() takeoffIdToSelect: EventEmitter<string> = new EventEmitter();
  currentGridState$: Observable<any>;
  groupInfo: string[];
  inactiveColumnsInfo: string[];

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private mepGridViewsApiService: MepGridViewsApi
  ) {
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
    this.mepGridViewsApiService.checkApplicationSettingsGroupExists();
  }

  ngOnInit(): void {
    this.stateService.showCreateViewDialog(false);
    this.currentGridState$ = this.quantityTakeoffManagerFacade.getCurrentGridState$;
    this.quantityTakeoffManagerFacade.createDeleteTakeoffEntrySignalRConnection();
    this.quantityTakeoffManagerFacade.createSaveTakeoffWithAnnotationsSignalRConnection();
  }

  ngOnDestroy(): void {
    this.quantityTakeoffManagerFacade.disconnectDeleteTakeoffEntrySignalR();
    this.quantityTakeoffManagerFacade.disconnectSaveTakeoffWithAnnotationsSignalR();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.resizedGridHeight) {
       this.takeoffItemGrid?.mepGrid.dxGrid.instance.updateDimensions();
    }
  }

  selectedTakeoffIdFromGrid(id: string) {
    this.takeoffIdToSelect.emit(id);
  }

  updateInactiveColumnInfo(event: { inactiveColumnInfo?: string[] }) {
    this.inactiveColumnsInfo = event.inactiveColumnInfo;
  }
}
