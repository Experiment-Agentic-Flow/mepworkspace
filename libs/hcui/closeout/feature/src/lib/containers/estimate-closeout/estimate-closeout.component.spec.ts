import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, BreakdownsPayload } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

import { EstimateCloseoutComponent } from './estimate-closeout.component';

describe('EstimateCloseoutComponent', () => {
  const closeoutFacade: CloseoutFacade = <any>{
    loadTotalLaborUsingLineItemData() {},
    loadSub() {},
    loadTotalLabor() {},
    loadTotalLaborFromLineItem() {},
    loadTotalPriceFromLineItem() {},
    loadLaborDetailFromLineItem() {},
    get lineItemTotalLabor$() {
      return of();
    },
    get lineItemTotalPrice$() {
      return of();
    },
    get lineItemDrawingBreakdowns$() {
      return of();
    },
    get lineItemWbsBreakdowns$() {
      return of();
    },
  };

  const closeoutStateService = <any>{
    get selectedEstimateId$() {
      return of();
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstimateCloseoutComponent],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should dispatch actions to fetch the labor and price data on init', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);

    const stateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of('test'));

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const totalLaborSpy = spyOn(closeoutFacade, 'loadTotalLaborFromLineItem').and.callFake(() => {});
    const totalPriceSpy = spyOn(closeoutFacade, 'loadTotalPriceFromLineItem').and.callFake(() => {});
    const laborDetailSpy = spyOn(closeoutFacade, 'loadLaborDetailFromLineItem').and.callFake(() => {});

    fixture.detectChanges();

    expect(totalLaborSpy).toHaveBeenCalledWith('test');
    expect(totalPriceSpy).toHaveBeenCalledWith('test');
    expect(laborDetailSpy).toHaveBeenCalledWith('test');
  });

  it('should load total labor using estimate line item data when required fields have values', () => {
    const createdModel: BreakdownsPayload = {
      drawingBreakdowns: [],
      systemBreakdowns: [],
      totalLabor: 0,
      totalPrice: 0,
      wbsBreakdowns: [],
    };

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    spyOnProperty(closeoutFacade, 'lineItemTotalLabor$').and.returnValue(of(0));
    spyOnProperty(closeoutFacade, 'lineItemTotalPrice$').and.returnValue(of(0));
    spyOnProperty(closeoutFacade, 'lineItemDrawingBreakdowns$').and.returnValue(of([]));
    spyOnProperty(closeoutFacade, 'lineItemWbsBreakdowns$').and.returnValue(of([]));
    const loadLaborSpy = spyOn(closeoutFacade, 'loadTotalLaborUsingLineItemData').and.callFake(() => {});

    fixture.detectChanges();

    expect(loadLaborSpy).toHaveBeenCalledWith(createdModel);
  });

  it('ngOnDestroy() should set alive to false', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toEqual(false);
  });
});
