import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ManageViewComponent } from '@hcworkspace/shared/estimating/grid-views/feature';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxSpeedDialActionModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/quantity-takeoff-item-grid.component';
import { TakeoffManagerOverviewComponent } from './quantity-takeoff-manager-overview.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';

describe('TakeoffManagerOverviewComponent', () => {
  let component: TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;
  let takeoffItemGridStub: any;
  let router: Router;

  beforeEach(async () => {
    const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
      getCurrentGridState$: EMPTY,
      isDrawingSelected$: of(true),
    });

    const stateServiceStub = MockService(StateService, {
      showCreateViewDialog: () => {},
    });

    const mepGridViewsApiServiceStub = MockService(GridViewsApi, {
      checkApplicationSettingsGroupExists: () => {},
    });

    router = MockService(Router);
    spyOnAllFunctions(router);

    takeoffItemGridStub = <any>{
      viewSelector: EMPTY,
      itemsGrid: <any>{
        dxGrid: {
          instance: { updateDimensions: jest.fn() },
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
        MockComponent(ManageViewComponent),
      ],
      providers: [
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: GridViewsApi, useFactory: () => mepGridViewsApiServiceStub },
        { provide: TakeoffItemGridComponent, useFactory: () => takeoffItemGridStub },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.takeoffItemGrid = takeoffItemGridStub;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onChanges', () => {
    it('should call updateDimensions when resizedGridHeight changes', () => {
      const updateDimensionsSpy = jest.spyOn(component.takeoffItemGrid.itemsGrid.dxGrid.instance, 'updateDimensions');

      component.resizedGridHeight = 100;
      component.ngOnChanges({
        resizedGridHeight: new SimpleChange(50, 100, false),
      });

      expect(updateDimensionsSpy).toHaveBeenCalled();
    });
  });

  it('should emit selected Takeoff Id From Grid', () => {
    let spy = jest.spyOn(component.takeoffIdToSelect, 'emit');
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

  describe('SignalR Connection Management', () => {
    it('should create delete takeoff entries SignalR connection on initialization', () => {
      const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
      const createConnectionSpy = jest.spyOn(
        quantityTakeoffManagerFacadeStub,
        'createDeleteTakeoffEntriesSignalRConnection'
      );

      component.ngOnInit();

      expect(createConnectionSpy).toHaveBeenCalled();
    });

    it('should create save takeoff with annotations SignalR connection on initialization', () => {
      const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
      const createConnectionSpy = jest.spyOn(quantityTakeoffManagerFacadeStub, 'createSaveTakeoffWithAnnotationsSignalRConnection');

      component.ngOnInit();

      expect(createConnectionSpy).toHaveBeenCalled();
    });

    it('should disconnect delete takeoff entries SignalR connection on destroy', () => {
      const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
      const disconnectSpy = jest.spyOn(quantityTakeoffManagerFacadeStub, 'disconnectDeleteTakeoffEntriesSignalR');

      component.ngOnDestroy();

      expect(disconnectSpy).toHaveBeenCalled();
    });

    it('should disconnect save takeoff with annotations SignalR connection on destroy', () => {
      const quantityTakeoffManagerFacadeStub = TestBed.inject(QuantityTakeoffManagerFacade);
      const disconnectSpy = jest.spyOn(quantityTakeoffManagerFacadeStub, 'disconnectSaveTakeoffWithAnnotationsSignalR');

      component.ngOnDestroy();

      expect(disconnectSpy).toHaveBeenCalled();
    });
  });

  describe('updateInactiveColumnInfo', () => {
    it('should set inactiveColumnsInfo from the event', () => {
      component.updateInactiveColumnInfo({ inactiveColumnInfo: ['col1', 'col2'] });

      expect(component.inactiveColumnsInfo).toEqual(['col1', 'col2']);
    });

    it('should set inactiveColumnsInfo to undefined when event has no inactiveColumnInfo', () => {
      component.updateInactiveColumnInfo({});

      expect(component.inactiveColumnsInfo).toBeUndefined();
    });
  });
});
