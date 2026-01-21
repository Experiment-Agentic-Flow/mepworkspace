import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RequisitionDetailsComponent } from './requisition-details.component';
import { MockService } from 'ng-mocks';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { mockRequisitions } from '../../../../data-access/src/lib/assets/constants/mock-requisition-items.const';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('RequisitionDetailsComponent', () => {
  let component: RequisitionDetailsComponent;
  let fixture: ComponentFixture<RequisitionDetailsComponent>;

  const requisitionsFacadeStub = MockService(SxmobileRequisitionsFacade, {
    setSelectedRequisitionId: jest.fn(),
    loadRequisitionById: jest.fn(),
    resetRequisitionDetails: jest.fn(),
    getRequisitionItems$: of(),
    getRequisitionDetails$: of(),
    isRequisitionByIdLoadSuccess$: of(),
    isRequisitionByIdLoadFailure$: of(),
  });

  const activatedRouteStub = {
    snapshot: {
      paramMap: {
        get: jest.fn().mockReturnValue('123'),
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequisitionDetailsComponent, MepSpinnerDirectiveStub],
      providers: [
        {
          provide: SxmobileRequisitionsFacade,
          useFactory: () => requisitionsFacadeStub,
        },
        {
          provide: ActivatedRoute,
          useValue: activatedRouteStub,
        },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequisitionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setSelectedRequisitionId with correct requisitionId', () => {
    const requisitionId = '123';
    jest.spyOn(activatedRouteStub.snapshot.paramMap, 'get').mockReturnValue(requisitionId);
    const spy = jest.spyOn(requisitionsFacadeStub, 'setSelectedRequisitionId');

    component.loadRequisitionDetailsHandler();

    expect(spy).toHaveBeenCalledWith(requisitionId);
  });

  it('should use an empty string if requisitionId is not available in the route params', () => {
    jest.spyOn(activatedRouteStub.snapshot.paramMap, 'get').mockReturnValue(null);

    component.loadRequisitionDetailsHandler();

    expect(requisitionsFacadeStub.setSelectedRequisitionId).toHaveBeenCalledWith('');
  });

  it('should call loadRequisitionById with correct requisitionId', () => {
    const requisitionId = '123';
    jest.spyOn(activatedRouteStub.snapshot.paramMap, 'get').mockReturnValue(requisitionId);
    const spy = jest.spyOn(requisitionsFacadeStub, 'loadRequisitionById');

    component.loadRequisitionDetailsHandler();

    expect(spy).toHaveBeenCalledWith(requisitionId);
  });

    it('should update selectedRequisition when requisitionItems$ and getRequisitionDetails$ emit values',  () => {
      const requisitionId = 'REQ-12345';
      jest.spyOn(activatedRouteStub.snapshot.paramMap, 'get').mockReturnValue(requisitionId);
    
      const requisitionDetailMock = mockRequisitions[0];
    
      const paginatedRequisitionMock: Paginated<RequisitionDetails> = {
        items: [requisitionDetailMock],
        itemCount: 1,
        totalPages: 1,
        totalItems: 1,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
    
      requisitionsFacadeStub.getRequisitionItems$ = of(paginatedRequisitionMock);
      requisitionsFacadeStub.getRequisitionDetails$ = of(requisitionDetailMock);
    
      component.loadRequisitionDetailsHandler();
  
      expect(component.selectedRequisition).toEqual(requisitionDetailMock);
    });

  it('should set showSpinner and loadFailure to false when isRequisitionByIdLoaSuccess$ emits', fakeAsync(() => {
    jest.spyOn(requisitionsFacadeStub.isRequisitionByIdLoadSuccess$, 'pipe').mockReturnValue(of(true));

    component.loadRequisitionDetailsHandler();
    tick();

    expect(component.showSpinner).toBe(false);
  }));
  2;

  it('should set showSpinner to false and loadFailure to true when isRequisitionByIdLoadFailure$ emits', fakeAsync(() => {
    jest.spyOn(requisitionsFacadeStub.isRequisitionByIdLoadFailure$, 'pipe').mockReturnValue(of(true));

    component.loadRequisitionDetailsHandler();
    tick();

    expect(component.showSpinner).toBe(false);
    expect(component.loadFailure).toBe(true);
  }));

  it('should set product image loaded state', () => {
    component.productImageLoadStateMap = {};

    component.setImageLoadedState('testId');

    expect(component.productImageLoadStateMap['testId']).toBeTruthy();
  });

  it('should reload the page', () => {
    const reloadMock = jest.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: reloadMock },
      writable: true,
    });

    component.reloadPage();

    expect(reloadMock).toHaveBeenCalled();
  });

  describe('getFormattedRequisitionName', () => {
    it('should return an empty string if selectedRequisition is null', () => {
      component.selectedRequisition = null;
      expect(component.getFormattedRequisitionName()).toBe('');
    });

    it('should return an empty string if requisitionName is null', () => {
      component.selectedRequisition = { requisitionName: null } as any;
      expect(component.getFormattedRequisitionName()).toBe('');
    });

    it('should return an empty string if requisitionName is undefined', () => {
      component.selectedRequisition = { requisitionName: undefined } as any;
      expect(component.getFormattedRequisitionName()).toBe('');
    });

    it('should return the requisitionName without commas', () => {
      component.selectedRequisition = { requisitionName: 'RequisitionName, 06/06/2024 08:01 PM' } as any;
      expect(component.getFormattedRequisitionName()).toBe('RequisitionName 06/06/2024 08:01 PM');
    });

    it('should return the requisitionName unchanged if there are no commas', () => {
      component.selectedRequisition = { requisitionName: 'RequisitionName 06/06/2024 08:01 PM' } as any;
      expect(component.getFormattedRequisitionName()).toBe('RequisitionName 06/06/2024 08:01 PM');
    });
  });

});
