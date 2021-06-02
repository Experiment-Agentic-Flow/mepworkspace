import { TestBed } from '@angular/core/testing';
import { EstimateLineItemPayload } from '@hcworkspace/data-models/estimate-models';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { CloseoutStateService } from '../../application-services/closeout-state.service';

import { EstimateCloseoutComponent } from './estimate-closeout.component';

describe('EstimateCloseoutComponent', () => {
  const closeoutFacade: CloseoutFacade = <any>{
    loadTotalLaborUsingEstimateLineItemData() {},
    loadSub() {},
    loadTotalLabor() {},
  };

  const closeoutStateService = <any>{
    loadTotalLaborFromEstimateLineItem() {},
    loadTotalPriceFromEstimateLineItem() {},
    loadLaborDetailFromEstimateLineItem() {},
    get totalLabor$() {
      return of();
    },
    get totalPrice$() {
      return of();
    },
    get drawingBreakdowns$() {
      return of();
    },
    get wbsBreakdowns$() {
      return of();
    },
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
    const totalLaborSpy = spyOn(stateService, 'loadTotalLaborFromEstimateLineItem').and.returnValue(of());
    const totalPriceSpy = spyOn(stateService, 'loadTotalPriceFromEstimateLineItem').and.returnValue(of());
    const laborDetailSpy = spyOn(stateService, 'loadLaborDetailFromEstimateLineItem').and.returnValue(of());

    fixture.detectChanges();

    expect(totalLaborSpy).toHaveBeenCalledWith('test');
    expect(totalPriceSpy).toHaveBeenCalledWith('test');
    expect(laborDetailSpy).toHaveBeenCalledWith('test');
  });

  it('should load total labor using estimate line item data when required fields have values', () => {
    const createdModel: EstimateLineItemPayload = {
      drawingBreakdowns: [],
      systemBreakdowns: [],
      totalLabor: 0,
      totalPrice: 0,
      wbsBreakdowns: [],
    };

    const fixture = TestBed.createComponent(EstimateCloseoutComponent);

    const stateService = TestBed.inject(CloseoutStateService);
    spyOnProperty(stateService, 'totalLabor$').and.returnValue(of(0));
    spyOnProperty(stateService, 'totalPrice$').and.returnValue(of(0));
    spyOnProperty(stateService, 'drawingBreakdowns$').and.returnValue(of([]));
    spyOnProperty(stateService, 'wbsBreakdowns$').and.returnValue(of([]));

    const closeoutFacade = TestBed.inject(CloseoutFacade);
    const loadLaborSpy = spyOn(closeoutFacade, 'loadTotalLaborUsingEstimateLineItemData').and.callFake(() => {});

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
