import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { StateService } from '../../application-services/state.service';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';

@Component({
  selector: 'mep-quantity-takeoff-manager-overview',
  templateUrl: './quantity-takeoff-manager-overview.component.html',
  styleUrls: ['./quantity-takeoff-manager-overview.component.scss'],
  standalone: false,
})
export class TakeoffManagerOverviewComponent implements OnInit {
  @ViewChild(TakeoffItemGridComponent, { static: false }) takeoffItemGrid: TakeoffItemGridComponent;
  @Input() resizedGridHeight: number;
  filter: FilterOptions;
  @Output() takeoffIdToSelect: EventEmitter<string> = new EventEmitter();
  currentGridState$: Observable<any>;
  groupInfo: string[];
  inactiveColumnsInfo: string[];

  constructor(
    public quantityTakeoffFacade: QuantityTakeoffFacade,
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
