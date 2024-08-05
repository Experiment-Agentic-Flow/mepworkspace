import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { ManageViewComponent } from '@hcworkspace/livecount/mep-grid-views/feature';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {
  OriginType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxSpeedDialActionModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { TakeoffPanelComponent } from '../../components/takeoff-panel/quantity-takeoff-panel.component';
import { TakeoffManagerOverviewComponent } from './quantity-takeoff-manager-overview.component';

describe('TakeoffManagerOverviewComponent', () => {
  let component: TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;
  let takeoffItemGridStub: any;

  const activatedRouteMock = {
    paramMap: of({
      get: () => {
        return 'modelId';
      },
    }),
  } as any;

  beforeEach(async () => {
    const newItem = {
      id: '1',
      itemDescription: 'desc',
      itemType: QuantityTakeoffItemType.other,
      estimateId: '1',
      origin: OriginType.manual,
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

    takeoffItemGridStub = <any>{
      viewSelector: EMPTY,
      mepGrid: <any>{
        dxGrid: {
          instance: { option() {} },
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        DxSpeedDialActionModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        TakeoffManagerOverviewComponent,
        MockComponent(MEPGridComponent),
        MockComponent(TakeoffItemGridComponent),
        MockComponent(TakeoffPanelComponent),
        MockComponent(ManageViewComponent),
      ],
      providers: [
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffItemGridComponent, useFactory: () => takeoffItemGridStub },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: Router, useValue: MockService(Router) },
      ],
    }).compileComponents();
  });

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
    component.onAddTakeoffButtonClick({ isTakeoffElementButtonClick: false });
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

  it('should change between 2D and 3D', () => {
    component.twoDView = true;
    let emitSpy = spyOn(component.on3DViewerToggleChange, 'emit');

    component.floatingButtonClicked();

    expect(component.twoDView).toBeFalse();
    expect(component.imageURL).toBe('assets/images/SegmentedSwitch_3D.svg');
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should change between 3D and 2D', () => {
    component.twoDView = false;
    let emitSpy = spyOn(component.on3DViewerToggleChange, 'emit');

    component.floatingButtonClicked();

    expect(component.twoDView).toBeTrue();
    expect(component.imageURL).toBe('assets/images/SegmentedSwitch_2D.svg');
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit selected Takeoff Id From Grid', () => {
    let spy = spyOn(component.takeoffIdToSelect, 'emit');
    component.selectedTakeoffIdFromGrid('123');
    expect(spy).toHaveBeenCalledWith('123');
  });

  it('should update current grid state whenever there is any change', () => {
    const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
    const gridState = { columns: [], filterValue: null, pageIndex: 0, pageSize: 100, searchText: '' } as any;
    component.currentGridState$.subscribe((state) => {
      expect(state).toBeUndefined();
    });

    quantityTakeoffManagerFacadeStub.getCurrentGridState$ = of(gridState);
    component.ngOnInit();

    component.currentGridState$.subscribe((state) => {
      expect(state).toEqual(gridState);
    });
  });

  it('should set groupInfo when onGroupingApplied is called', () => {
    const event = [];
    component.updateHiddenColumnInfo({ hiddenColumnInfo: event });
    expect(component.hiddenColumnsInfo).toEqual(event);
  });

  it('should set twoDView when modelId is not set in the route', () => {
    activatedRouteMock.paramMap = of({
      get: () => {},
    });
    fixture.detectChanges();
    component.ngOnInit();
    expect(component.twoDView).toBeFalse();
  });

  it('should open takeoff Element slider panel on AddTakeoff Element Button Click', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let facadeSpy = spyOn(facade, 'onAddQuantityTakeoffButtonClick');
    component.onAddTakeoffButtonClick({ isTakeoffElementButtonClick: true });
    expect(facadeSpy).toHaveBeenCalled();
    expect(component.isTakeoffElementButtonClick).toBeTruthy();
  });

  it('should set selected row property on selecting a Takeoff row From Grid', () => {
    expect(component.selectedRow).toBeUndefined();
    const quantityTakeoffItem = {
      id: 'qti-id',
      itemDescription: 'QTI Description',
    } as QuantityTakeoffItem;

    component.selectedRowFromGrid(quantityTakeoffItem);
    expect(component.selectedRow).toEqual(quantityTakeoffItem);
  });
});
