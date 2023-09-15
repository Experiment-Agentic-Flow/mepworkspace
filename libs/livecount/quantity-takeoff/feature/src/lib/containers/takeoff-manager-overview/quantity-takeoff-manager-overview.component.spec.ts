import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffManagerOverviewComponent } from './quantity-takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffPanelComponent } from '../../components/takeoff-panel/quantity-takeoff-panel.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { StateService } from '../../application-services/state.service';
import { ManageViewComponent } from '@hcworkspace/livecount/mep-grid-views/feature';

describe('TakeoffManagerOverviewComponent', () => {
  let component: TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;
  let takeoffItemGridStub: any;

  beforeEach(waitForAsync(() => {
    const newItem = {
      id: '1',
      itemDescription: 'desc',
      itemType: QuantityTakeoffItemType.manual,
      estimateId: '1',
    };

    const takeoffFacade = MockService(QuantityTakeoffFacade, {
      quantityTakeoffCommitted$: of(null),
      quantityTakeoffCancelled$: of(null),
      quantityTakeoffItem$: of(newItem),
      quantityTakeoffPanelOpened$: of(true),
    });

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
      getDataSourceConfiguration: () => <any>{},
    });

    const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
      getCurrentGridState$: EMPTY,
      resetIsTakeoffManagerLoaded: () => <any>{},
    });

    const stateServiceStub = MockService(StateService, {
      showCreateViewDialog: () => {},
      checkApplicationSettingsGroupExists: () => {},
    });

    takeoffItemGridStub = <any> {
      viewSelector: EMPTY,
      mepGrid: <any>{
        dxGrid: {
          instance: { option() {} },
        },
    }};

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffManagerOverviewComponent, MockComponent(MEPGridComponent), MockComponent(TakeoffItemGridComponent), MockComponent(TakeoffPanelComponent), MockComponent(ManageViewComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffItemGridComponent, useFactory: () => takeoffItemGridStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    component = fixture.componentInstance;
    component.takeoffItemGrid = takeoffItemGridStub;
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open slider panel on AddTakeoff Button Click', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let facadeSpy = spyOn(facade, 'onAddQuantityTakeoffButtonClick');
    component.onAddTakeoffButtonClick();
    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should add the new Item on TakeoffPanel Add Takeoff', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let commitSpy = spyOn(facade, 'commitQuantityTakeoff');
    component.onTakeoffPanelAddTakeoff();
    expect(commitSpy).toHaveBeenCalled();
  });

  it('should emit toShow3D on toggle', () => {
    let spy = spyOn(component.on3DViewerToggleChange, 'emit');
    component.on3DViewToggleClick(true);
    expect(spy).toHaveBeenCalled();
  });

  it('should emit selected Takeoff Id From Grid', () => {
    let spy = spyOn(component.takeoffIdToSelect, 'emit');
    component.selectedTakeoffIdFromGrid('123');
    expect(spy).toHaveBeenCalledWith('123');
  });

  it('should update current grid state whenever there is any change', () => {
    const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
    const gridState = {columns: [], filterValue: null, pageIndex: 0, pageSize: 100, searchText: "" } as any;
    component.currentGridState$.subscribe(state => {
      expect(state).toBeUndefined();
    });

    quantityTakeoffManagerFacadeStub.getCurrentGridState$ = of(gridState);
    component.ngOnInit();

    component.currentGridState$.subscribe(state => {
      expect(state).toEqual(gridState);
    });
  });
  it('should set isGroupingApplied to true when event is true', () => {
    component.onGroupingApplied(true);
    expect(component.isGroupingApplied).toBe(true);
  });

  it('should set isGroupingApplied to false when event is false', () => {
    component.onGroupingApplied(false);
    expect(component.isGroupingApplied).toBe(false);
  });
});
