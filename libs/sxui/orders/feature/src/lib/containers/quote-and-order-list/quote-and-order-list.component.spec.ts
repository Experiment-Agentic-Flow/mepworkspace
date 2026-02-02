import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { provideZoneChangeDetection } from '@angular/core';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuoteAndOrderListComponent } from './quote-and-order-list.component';
import { By } from '@angular/platform-browser';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';
import { StateService } from '../../application-services/state.service';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EMPTY, of } from 'rxjs';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('QuoteAndOrderListComponent', () => {
  let component: QuoteAndOrderListComponent;
  let fixture: ComponentFixture<QuoteAndOrderListComponent>;

  beforeEach(async () => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      ordersBreadcrumbs$: EMPTY,
    });

    const stateServiceStub = {
      selectedProject$: of({}),
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        QuoteAndOrderListComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(OrderListGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translate = jasmine
      .createSpy('translate')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should add breadcrumb to state', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'addNewBreadcrumb');

      fixture = TestBed.createComponent(QuoteAndOrderListComponent);
      
      fixture.detectChanges();

      expect(ordersFacade.addNewBreadcrumb).toHaveBeenCalled();
    });

    it('should set this.breadCrumbs$', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      mockTranslateObject('orders.quotesAndOrders', 'Quotes & Orders');

      ordersFacade.ordersBreadcrumbs$ = of([{name: 'Orders', path: '/orders'}, 
                  {name: 'Quotes & Orders', path: "/orders/quoteandorderlist"}]);

      fixture = TestBed.createComponent(QuoteAndOrderListComponent);

      fixture.detectChanges();

      const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

      expect(breadCrumbComponent.breadcrumbList.length).toEqual(2);
    });
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when ', () => {
      fixture = TestBed.createComponent(QuoteAndOrderListComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'ordersBreadcrumbsChanged');

      fixture.componentInstance.onItemSelected(2);

      expect(ordersFacade.ordersBreadcrumbsChanged).toHaveBeenCalled();
    });
  });
});
