import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { NavigationBreadcrumbsComponent, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { EMPTY, of, Subject } from 'rxjs';
import { OrdersComponent } from './orders.component';
import {
  defaultSecondaryButtonToolbarItem,
  MepToolbarComponent,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from '../../components/order-selection/order-selection.component';
import { Router } from '@angular/router';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;

  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = MockService(SxuiProjectsFacade, {
        selectedProject$: of(<any>{}),
        selectedBom$: of(<any>{}),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        order$: EMPTY,
        isLoadOrder$: EMPTY,
        orderIds$: EMPTY,
      });

      const routerStub = MockService(Router);

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
        declarations: [
          OrdersComponent,
          MockComponent(OrderDetailsComponent),
          MockComponent(OrderItemsComponent),
          MockComponent(NavigationBreadcrumbsComponent),
          MockComponent(MepToolbarComponent),
          MockComponent(SpinnerDirective),
          MockComponent(OrderSelectionComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Router, useFactory: () => routerStub },
          { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(OrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the "has unsaved changes" flag when the order details are changed', () => {
    component.onOrderChanged();

    expect(component.hasUnsavedChanges).toBeTruthy();
  });

  describe('Breadcrumbs', () => {
    const mockTranslate = (key, value) => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translateObject = jasmine
        .createSpy('translateObject')
        .withArgs(jasmine.any(String))
        .and.returnValue('')
        .withArgs(key)
        .and.returnValue(value);
    };

    it('should contain a link for root projects that displays a translated name and the route', () => {
      mockTranslate('procurementProjects.projects', 'translated-projects');

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ id: '001', name: 'selected-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'translated-projects',
            path: '/projects',
          },
        ])
      );
    });

    it('should contain a link for the selected project that displays the project name and the route', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ id: '001', name: 'selected-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'selected-project',
            path: '/projects/001',
          },
        ])
      );
    });

    it('should contain a link for bom list that displays a translated name and the route', () => {
      mockTranslate('procurementProjects.bomList', 'translated-bom-list');

      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({} as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'translated-bom-list',
            path: '/bomlist',
          },
        ])
      );
    });

    it('should contain a link to the project', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const breadcrumb = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);

      expect(breadcrumb.breadcrumbList).toEqual(
        jasmine.arrayContaining([
          {
            name: 'test-project',
            path: '/projects/undefined',
          },
        ])
      );
    });
  });

  describe('Toolbar', () => {
    let ordersToolbarItems: MEPToolbarItem[];
    let orderIdsSubject: Subject<string[]>;
    beforeEach(() => {
      orderIdsSubject = new Subject();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderIds$ = orderIdsSubject.asObservable();
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'procurementProjects.returnToBOM') {
          return <any>'returnToBOM';
        }
        if (key === 'procurementProjects.projectDetails.orders.save') {
          return <any>'save';
        }

        return <any>'';
      });
      fixture = TestBed.createComponent(OrdersComponent);
      fixture.detectChanges();
      const mepToolbarComponent = fixture.debugElement
        .query(By.directive(MepToolbarComponent))
        .injector.get(MepToolbarComponent);
      ordersToolbarItems = mepToolbarComponent.toolbarItems;
    });

    describe('Return to BOM', () => {
      it('should be first item in the toolbar', () => {
        const returnToBOM = ordersToolbarItems[0];

        expect(returnToBOM.location).toEqual('before');
      });

      it('should navigate to BOM when clicked', () => {
        const router = TestBed.inject(Router);
        spyOn(router, 'navigate');

        component.performReturnToBom();

        expect(router.navigate).toHaveBeenCalledWith(['/bom']);
      });
    });

    describe('Save Button', () => {
      it('should use default secondary toolbar button', () => {
        const saveButton = ordersToolbarItems[1];

        expect(saveButton).toEqual(jasmine.objectContaining({ ...defaultSecondaryButtonToolbarItem }));
      });

      it('should have translated text', () => {
        const saveButton = ordersToolbarItems[1];

        expect(saveButton.text).toEqual('save');
      });
    });

    describe('Order Selection', () => {
      let orderSelectionToolbarItem: MEPToolbarItem;

      beforeEach(() => {
        orderSelectionToolbarItem = ordersToolbarItems[2];
      });

      it('should assign id for order selection', () => {
        expect(orderSelectionToolbarItem.id).toEqual('order-selection');
      });

      it('should place order selection center of the toolbar', () => {
        expect(orderSelectionToolbarItem.location).toEqual('center');
      });

      it('should assign order selection component as html template ref', () => {
        expect(orderSelectionToolbarItem.htmlTemplateRef).toEqual(fixture.componentInstance.orderSelectionComponent);
      });

      it('should hide order selection toolbar item there is less than equal one order', () => {
        let emit: boolean;
        orderSelectionToolbarItem.hideItem$.subscribe((result) => (emit = result));

        orderIdsSubject.next(['1']);

        expect(emit).toBeTruthy();
      });
    });
  });

  describe('Busy Spinner', () => {
    it('should show busy spinner after navigating to orders page', () => {
      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeTruthy();
    });

    it('should show busy spinner while loading order', () => {
      const isLoadOrderSubject = new Subject<any>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        accountNo: 'account-no-1',
        billingAddress: 'billing-address-1',
        bomName: 'bom-name-1',
        contactEmails: ['contact-email-1'],
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate: new Date(),
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
      });
      ordersFacade.isLoadOrder$ = isLoadOrderSubject.asObservable();
      fixture = TestBed.createComponent(OrdersComponent);
      fixture.detectChanges();

      isLoadOrderSubject.next({});
      fixture.detectChanges();

      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeTruthy();
    });

    it('should stop busy spinner while order details have been received', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        accountNo: 'account-no-1',
        billingAddress: 'billing-address-1',
        bomName: 'bom-name-1',
        contactEmails: ['contact-email-1'],
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate: new Date(),
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
      });

      fixture = TestBed.createComponent(OrdersComponent);
      fixture.detectChanges();

      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeFalsy();
    });
  });

  describe('Busy Spinner', () => {
    it('should show busy spinner while loading order', () => {
      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeTruthy();
    });

    it('should stop busy spinner while order details have been received', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        accountNo: 'account-no-1',
        billingAddress: 'billing-address-1',
        bomName: 'bom-name-1',
        contactEmails: ['contact-email-1'],
        id: 'id-1',
        internalNotes: 'internal-notes-1',
        isEmailToSupplier: false,
        projectName: 'project-name-1',
        purchaseOrderNo: 'purchase-order-no-1',
        requiredByDate: new Date(),
        shippingAddress: 'shipping-address-1',
        status: OrderStatusEnum.Draft,
        supplierName: 'supplier-name-1',
        totalOrderCost: 1000,
        totalOrderQuantity: 10,
      });

      fixture = TestBed.createComponent(OrdersComponent);
      fixture.detectChanges();

      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeFalsy();
    });
  });
});
