import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { MyQuotesAndOrdersComponent } from './my-quotes-and-orders.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';

describe('MyQuotesAndOrdersComponent', () => {
  let component: MyQuotesAndOrdersComponent;
  let fixture: ComponentFixture<MyQuotesAndOrdersComponent>;

  beforeEach(waitForAsync(() => {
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
    }).compileComponents();

    fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
