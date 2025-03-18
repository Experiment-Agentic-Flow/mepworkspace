import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionsComponent } from './requisitions.component';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { requisitionTabsConst } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('RequsitionsComponent', () => {
  let component: RequisitionsComponent;
  let fixture: ComponentFixture<RequisitionsComponent>;

  beforeEach(async () => {
    const requisitionsFacadeStub = MockService(SxmobileRequisitionsFacade, {
      getRequisitionItems$: EMPTY,
      isRequisitionsLoadSuccess$: EMPTY,
      isRequisitionsLoadFailure$: EMPTY,
      getActiveTabId$: EMPTY,
    });

    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      setActiveMainRoute: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [RequisitionsComponent, MepSpinnerDirectiveStub],
      providers: [
        {
          provide: SxmobileRequisitionsFacade,
          useFactory: () => requisitionsFacadeStub,
        },
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequisitionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onTabChange', () => {
    beforeEach(() => {
      component.tabs = [
        { id: 0, label: RequisitionStatuses.Approved },
        { id: 1, label: RequisitionStatuses.Submitted },
      ];
      component.paginationDetails = { pageNumber: 1, pageSize: 1 };
    });

    it('should set activeTabId correctly', () => {
      component.onTabChange(requisitionTabsConst.Submitted.id);
      expect(component.activeTabId).toBe(requisitionTabsConst.Submitted.id);
    });

    it('should reset paginationDetails.pageNumber to 1', () => {
      component.onTabChange(1);
      expect(component.paginationDetails.pageNumber).toBe(1);
    });

    it('should call loadRequisitions with the active tab name in lowercase', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      const setActiveTabIdSpy = jest.spyOn(facade, 'setActiveTabId');
      component.onTabChange(requisitionTabsConst.Submitted.id);
      expect(setActiveTabIdSpy).toHaveBeenCalledWith(requisitionTabsConst.Submitted.id);
    });
  });

  describe('onPageChange', () => {
    beforeEach(() => {
      component.paginationDetails = { pageNumber: 1, pageSize: 1 };
    });

    it('should update paginationDetails.pageNumber with event.detail', () => {
      const event = { detail: 3 } as CustomEvent;
      component.onPageChange(event);
      expect(component.paginationDetails.pageNumber).toBe(3);
    });

    it('should call loadRequisitions', () => {
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitions');
      const event = { detail: 2 } as CustomEvent;
      component.onPageChange(event);
      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });
  });

  describe('onInit block', () => {
    it('should set showSpinner to true when isRequisitionsLoadSuccess$ emits', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      facade.isRequisitionsLoadSuccess$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
    });

    it('should set showSpinner to true when isRequisitionsLoadFailure$ emits', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);

      facade.isRequisitionsLoadFailure$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
    });

    it('should set activeTabId dynamic value and call loadRequisitionsHandler', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitions');

      facade.getActiveTabId$ = of(1) as any;
      component.ngOnInit();

      expect(component.activeTabId).toEqual(1);
      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });

    it('should set activeTabId default value (Submitted id = 1) and call loadRequisitionsHandler', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitions');

      facade.getActiveTabId$ = of(null) as any;
      component.ngOnInit();

      expect(component.activeTabId).toEqual(requisitionTabsConst.Submitted.id);
      expect(loadRequisitionsSpy).toHaveBeenCalled();
    });
  });

  describe('loadRequisitionsHandler', () => {
    beforeEach(() => {
      component.tabs = [
        { id: 0, label: RequisitionStatuses.Approved },
        { id: 1, label: RequisitionStatuses.Submitted },
      ];
      component.paginationDetails = { pageNumber: 2, pageSize: 1 };
    });

    it('should set activeTabName based on the selected tab', () => {
      component.loadRequisitionsHandler(1);
      expect(component.activeTabName).toBe(RequisitionStatuses.Submitted);
    });

    it('should reset paginationDetails.pageNumber to 1', () => {
      component.loadRequisitionsHandler(1);
      expect(component.paginationDetails.pageNumber).toBe(1);
    });

    it('should call loadRequisitions with the activeTabName in lowercase', () => {
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitions');
      component.loadRequisitionsHandler(1);
      expect(loadRequisitionsSpy).toHaveBeenCalledWith('submitted');
    });
  });

  describe('onItemClick', () => {
    it('should call setSelectedRequisitionId with the given requisitionId', () => {
      const facade = TestBed.inject(SxmobileRequisitionsFacade);
      const setSelectedRequisitionIdSpy = jest.spyOn(facade, 'setSelectedRequisitionId');

      const requisitionId = '12345';
      component.onItemClick(requisitionId);

      expect(setSelectedRequisitionIdSpy).toHaveBeenCalledWith(requisitionId);
    });

    it('should navigate to the requisition details page with the given requisitionId', () => {
      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      const requisitionId = '12345';
      component.onItemClick(requisitionId);

      expect(navigateSpy).toHaveBeenCalledWith(['requisitions', requisitionId]);
    });
  });

  describe('setImageLoadedState', () => {
    it('should set product image loaded state', () => {
      component.productImageLoadStateMap = {};

      component.setImageLoadedState('testId');

      expect(component.productImageLoadStateMap['testId']).toBeTruthy();
    });
  });

  describe('clearProductImageLoadStateMap', () => {
    it('should clear image loaded state', () => {
      component.productImageLoadStateMap = {
        key1: 'testId',
        key2: 'testId2',
      };

      component.clearProductImageLoadStateMap();

      expect(Object.keys(component.productImageLoadStateMap).length).toEqual(0);
    });
  });
});
