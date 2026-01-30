import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MockComponent, MockService } from 'ng-mocks';
import { MyQuotesAndOrdersComponent } from './my-quotes-and-orders.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';
import { EMPTY } from 'rxjs';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('MyQuotesAndOrdersComponent', () => {
  let component: MyQuotesAndOrdersComponent;
  let fixture: ComponentFixture<MyQuotesAndOrdersComponent>;

  beforeEach(waitForAsync(() => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      ordersBreadcrumbs$: EMPTY,
    });
    
    TestBed.configureTestingModule({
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
      declarations: [MyQuotesAndOrdersComponent, MockComponent(OrderListGridComponent)],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translate = jasmine
      .createSpy('translate')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set breadcrumbs', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'setOrdersBreadcrumbs');

      mockTranslateObject("orders.myQuotesAndOrders", "My Quotes & Orders");

      fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);      

      fixture.detectChanges();

      expect(ordersFacade.setOrdersBreadcrumbs).toHaveBeenCalledWith([
        {
          id: 'myQuotesAndOrders',
          name: 'My Quotes & Orders',
          path: '/orders/myquotesandorders',
        },
      ]);
    });
  });
});
