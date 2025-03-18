import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RequisitionDetailsComponent } from './requisition-details.component';
import { MockService } from 'ng-mocks';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { mockRequisitions } from '../../../../data-access/src/lib/assets/constants/mock-requisition-items.const';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';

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
    requisitionBreadcrumbsChanged: jest.fn(),
    setRequisitionBreadcrumbs: jest.fn(),
    setSelectedRequisitionId: jest.fn(),
    loadRequisitionById: jest.fn(),
    addNewBreadcrumb: jest.fn(),
    resetRequisitionDetails: jest.fn(),
    requisitionBreadcrumbs$: of(),
    getRequisitionDetails$: of(),
    isRequisitionByIdLoaSuccess$: of(),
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

  it('should call requisitionBreadcrumbsChanged with the correct value', () => {
    const testValue = 123;
    const spy = jest.spyOn(requisitionsFacadeStub, 'requisitionBreadcrumbsChanged');

    component.onItemSelected(testValue);

    expect(spy).toHaveBeenCalledWith(testValue);
  });

  it('should call addNewBreadcrumb when setBreadCrumbs is triggered', () => {
    const requisitionMock: RequisitionDetails = mockRequisitions[0];

    jest.spyOn(requisitionsFacadeStub, 'addNewBreadcrumb');

    component.selectedRequisition = requisitionMock;

    component.setBreadCrumbs();

    expect(requisitionsFacadeStub.addNewBreadcrumb).toHaveBeenCalledWith({
      id: 'requisition-details',
      name: mockRequisitions[0]?.requisitionName,
    });
  });

  it('should set breadCrumbs$ to requisitionBreadcrumbs$', () => {
    component.loadRequisitionDetailsHandler();

    expect(component.breadCrumbs$).toBe(requisitionsFacadeStub.requisitionBreadcrumbs$);
  });

  it('should call setRequisitionBreadcrumbs with correct values', () => {
    const spy = jest.spyOn(requisitionsFacadeStub, 'setRequisitionBreadcrumbs');

    component.loadRequisitionDetailsHandler();

    expect(spy).toHaveBeenCalledWith([{ id: 'requisitions', name: 'Requisitions', path: Urls.requisitions }]);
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

  it('should update selectedRequisition when getRequisitionDetails$ emits a value', () => {
    const requisitionMock: RequisitionDetails = mockRequisitions[0];
    requisitionsFacadeStub.getRequisitionDetails$ = of(requisitionMock);
    component.loadRequisitionDetailsHandler();

    expect(component.selectedRequisition).toEqual(requisitionMock);
  });

  it('should call setBreadCrumbs when selectedRequisition has an id', () => {
    const requisitionMock: RequisitionDetails = mockRequisitions[0];
    requisitionsFacadeStub.getRequisitionDetails$ = of(requisitionMock);
    const spy = jest.spyOn(component, 'setBreadCrumbs');

    component.loadRequisitionDetailsHandler();

    expect(spy).toHaveBeenCalled();
  });

  it('should set showSpinner to false when isRequisitionByIdLoaSuccess$ emits', fakeAsync(() => {
    jest.spyOn(requisitionsFacadeStub.isRequisitionByIdLoaSuccess$, 'pipe').mockReturnValue(of(true));

    component.loadRequisitionDetailsHandler();
    tick();

    expect(component.showSpinner).toBe(false);
  }));
  2;

  it('should set showSpinner to false when isRequisitionByIdLoadFailure$ emits', fakeAsync(() => {
    jest.spyOn(requisitionsFacadeStub.isRequisitionByIdLoadFailure$, 'pipe').mockReturnValue(of(true));

    component.loadRequisitionDetailsHandler();
    tick();

    expect(component.showSpinner).toBe(false);
  }));

  it('should set product image loaded state', () => {
    component.productImageLoadStateMap = {};

    component.setImageLoadedState('testId');

    expect(component.productImageLoadStateMap['testId']).toBeTruthy();
  });
});
