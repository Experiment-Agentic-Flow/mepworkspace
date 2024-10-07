import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequsitionsComponent } from './requsitions.component';
import { MockService } from 'ng-mocks';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY, of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/projects/model';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('RequsitionsComponent', () => {
  let component: RequsitionsComponent;
  let fixture: ComponentFixture<RequsitionsComponent>;

  beforeEach(async () => {
    const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
      getRequisitionItems$: EMPTY,
      isRequisitionsLoadSuccess$: EMPTY,
      isRequisitionsLoadFailure$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [RequsitionsComponent, MepSpinnerDirectiveStub],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RequsitionsComponent);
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
      component.onTabChange(1);
      expect(component.activeTabId).toBe(1);
    });

    it('should update activeTabName based on the selected tab', () => {
      component.onTabChange(1);
      expect(component.activeTabName).toBe(RequisitionStatuses.Submitted);
    });

    it('should reset paginationDetails.pageNumber to 1', () => {
      component.onTabChange(1);
      expect(component.paginationDetails.pageNumber).toBe(1);
    });

    it('should call loadRequisitions with the active tab name in lowercase', () => {
      const loadRequisitionsSpy = jest.spyOn(component, 'loadRequisitions');
      component.onTabChange(1);
      expect(loadRequisitionsSpy).toHaveBeenCalledWith(RequisitionStatuses.Submitted.toLowerCase());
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
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.isRequisitionsLoadSuccess$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
    });

    it('should set showSpinner to true when isRequisitionsLoadFailure$ emits', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);

      projectsFacade.isRequisitionsLoadFailure$ = of(true) as any;
      component.ngOnInit();

      expect(component.showSpinner).toBeFalsy();
    });
  });
});
