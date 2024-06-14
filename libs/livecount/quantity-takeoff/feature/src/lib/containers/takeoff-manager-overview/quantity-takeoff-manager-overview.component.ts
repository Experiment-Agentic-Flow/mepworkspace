import { AfterViewInit, Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';
import { MEPToolbarItem, defaultCustomHtmlToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { StateService } from '../../application-services/state.service';
import config from 'devextreme/core/config';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-quantity-takeoff-manager-overview',
  templateUrl: './quantity-takeoff-manager-overview.component.html',
  styleUrls: ['./quantity-takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit, AfterViewInit {
  @ViewChild(TakeoffItemGridComponent, { static: false }) takeoffItemGrid: TakeoffItemGridComponent;

  filter: FilterOptions;
  isAddTakeoffItemSliderOpened = false;
  isTakeoffElementButtonClick = false;
  selectedRow: QuantityTakeoffItem;
  @Output() on3DViewerToggleChange: EventEmitter<boolean> = new EventEmitter();
  @Output() takeoffIdToSelect: EventEmitter<string> = new EventEmitter();
  currentGridState$: Observable<any>;
  groupInfo: string[];
  hiddenColumnsInfo: string[];
  twoDView: boolean = true;
  imageURL: string;

  constructor(
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private router: Router,
    private route: ActivatedRoute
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
    this.route.paramMap.subscribe((params: ParamMap) => {
      const threeDView = !!params.get('modelId');
      if (threeDView) {
        this.twoDView = false;
        this.changingView();
      } else {
        this.getImageURL();
      }
    });
    this.stateService.showCreateViewDialog(false);
    this.currentGridState$ = this.quantityTakeoffManagerFacade.getCurrentGridState$;
  }

  ngAfterViewInit(): void {
    let toolbarItems = this.takeoffItemGrid.mepGrid?.dxGrid?.instance.option('toolbar.items') as MEPToolbarItem[];
    toolbarItems?.unshift(
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'selectView',
        location: 'before',
        htmlTemplateRef: this.takeoffItemGrid.viewSelector,
      } as MEPToolbarItem,
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'viewMenus',
        location: 'before',
        htmlTemplateRef: this.takeoffItemGrid.viewMenus,
      } as MEPToolbarItem
    );
    this.takeoffItemGrid.mepGrid?.dxGrid?.instance.option('toolbar.items', toolbarItems);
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

  onTakeoffPanelClose() {}

  on3DViewToggleClick(event: boolean) {
    this.on3DViewerToggleChange.emit(event);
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

  floatingButtonClicked() {
    this.twoDView = !this.twoDView;
    this.changingView();
  }

  changingView() {
    this.getImageURL();
    this.on3DViewerToggleChange.emit(!this.twoDView);
    if (this.twoDView) this.router.navigate(['/quantity-takeoff']);
  }

  getImageURL() {
    this.imageURL = this.twoDView ? 'assets/images/SegmentedSwitch_2D.svg' : 'assets/images/SegmentedSwitch_3D.svg';
  }

  get elementDescription() {
    let count = (+this.selectedRow?.count?.value) + 1 || 1;
    return this.selectedRow?.itemDescription + ' (' + (count) + ')';
  }
}
