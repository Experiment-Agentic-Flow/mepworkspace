import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffManagerOverviewComponent } from './takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/takeoff-item-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/viconext/qty-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('TakeoffManagerOverviewComponent', () => {
  let component: TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;

  beforeEach(waitForAsync(() => {
    const newItem = {
      id: '1',
      itemDescription: 'desc',
      itemType: 1,
    };

    const takeoffFacade = MockService(QuantityTakeoffFacade, {
      quantityTakeoffFinished$: of(null),
      quantityTakeoffItem$: of(newItem),
    });

    const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
      getDataSourceConfiguration: () => <any>{},
    });

    const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
      resetIsTakeoffManagerLoaded: () => <any>{},
    });

    const stateServiceStub = MockService(StateService, {
      selectedEstimateId$: EMPTY
    })

    TestBed.configureTestingModule({
      declarations: [TakeoffManagerOverviewComponent, MockComponent(TakeoffItemGridComponent)],
      providers: [
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get data source for takeoff manager grid', () => {
    const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    const getDataSourceConfigurationSpy = spyOn(quantityTakeoffService, 'getDataSourceConfiguration');

    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.selectedEstimateId$ = of('1');

    const fixture = TestBed.createComponent(TakeoffManagerOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      filterOptions: {
        estimateId: '1',
      },
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(component.takeoffItems, expectedRequestOptions);
  });

  it('should open slider panel on AddTakeoff Button Click', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let facadeSpy = spyOn(facade, 'onAddQuantityTakeoffButtonClick');

    component.onAddTakeoffButtonClick();
    expect(component.isAddTakeoffItemSliderOpened).toBeTruthy();
    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should add the new Item on TakeoffPanel Add Takeoff', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let commitSpy = spyOn(facade, 'commitQuantityTakeoff');
    let commitSuccessSpy = spyOn(facade, 'commitSuccess');
    component.newlyAddedTakeoffItem = undefined;

    component.onTakeoffPanelAddTakeoff();
    expect(component.newlyAddedTakeoffItem).toBeDefined;
    expect(commitSpy).toHaveBeenCalled();
    expect(commitSuccessSpy).toHaveBeenCalled();
  });

  it('should set close panel variable on Takeoff Panel Close', () => {
    component.isAddTakeoffItemSliderOpened = true;

    component.onTakeoffPanelClose();
    expect(component.isAddTakeoffItemSliderOpened).toBeFalsy();
  });
});
