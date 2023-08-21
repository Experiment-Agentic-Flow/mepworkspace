import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffManagerOverviewComponent } from './takeoff-manager-overview.component';
import { TakeoffItemGridComponent } from '../../components/takeoff-item-grid/takeoff-item-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { of } from 'rxjs';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('TakeoffManagerOverviewComponent', () => {
  let component: TakeoffManagerOverviewComponent;
  let fixture: ComponentFixture<TakeoffManagerOverviewComponent>;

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
      resetIsTakeoffManagerLoaded: () => <any>{},
    });

    TestBed.configureTestingModule({
      declarations: [TakeoffManagerOverviewComponent, MockComponent(TakeoffItemGridComponent)],
      providers: [
        { provide: QuantityTakeoffFacade, useFactory: () => takeoffFacade },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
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

  it('should open slider panel on AddTakeoff Button Click', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let facadeSpy = spyOn(facade, 'onAddQuantityTakeoffButtonClick');
    let panelStateSpy = spyOn(component, 'quantityTakeoffPanelState');
    component.onAddTakeoffButtonClick();
    expect(facadeSpy).toHaveBeenCalled();
    expect(panelStateSpy).toHaveBeenCalled();
  });

  it('should add the new Item on TakeoffPanel Add Takeoff', () => {
    let facade = TestBed.inject(QuantityTakeoffFacade);
    let commitSpy = spyOn(facade, 'commitQuantityTakeoff');
    component.onTakeoffPanelAddTakeoff();
    expect(commitSpy).toHaveBeenCalled();
  });

  it('should set close panel variable on Takeoff Panel Close', () => {
    let panelStateSpy = spyOn(component, 'quantityTakeoffPanelState');
    component.onTakeoffPanelClose();
    expect(panelStateSpy).toHaveBeenCalled();
  });
  it('should emit toShow3D on toggle', () => {
    let spy = spyOn(component.on3DViewerToggleChange, 'emit');
    component.on3DViewToggleClick(true);
    expect(spy).toHaveBeenCalled();
  });
});
