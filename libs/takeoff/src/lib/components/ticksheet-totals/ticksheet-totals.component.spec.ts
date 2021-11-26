import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { TicksheetTotalsComponent } from './ticksheet-totals.component';
import { Store } from '@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('TicksheetTotalsComponent', () => {
  let component: TicksheetTotalsComponent;
  let fixture: ComponentFixture<TicksheetTotalsComponent>;

  const estimateFacadeStub = {
    get currency$() {
      return of();
    }
  };

  beforeEach(waitForAsync(() => {
    const storeStub = <any>{
      select() {
        return EMPTY;
      },
      dispatch(action: any) {}
    };
    TestBed.configureTestingModule({
      declarations: [TicksheetTotalsComponent],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: Store, useValue: storeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TicksheetTotalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
