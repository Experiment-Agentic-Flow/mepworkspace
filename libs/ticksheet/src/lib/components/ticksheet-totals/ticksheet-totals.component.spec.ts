import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { empty, of } from 'rxjs';
import { TicksheetTotalsComponent } from './ticksheet-totals.component';
import { Store } from '@ngrx/store';
import { EstimatesFacade } from '@hcworkspace/persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('TicksheetTotalsComponent', () => {
  let component: TicksheetTotalsComponent;
  let fixture: ComponentFixture<TicksheetTotalsComponent>;

  const estimateFacadeStub = {
    get currency$() {
      return of();
    }
  };

  beforeEach(async(() => {
    const storeStub = <any>{
      select() {
        return empty();
      },
      dispatch(action: any) {}
    };
    TestBed.configureTestingModule({
      declarations: [TicksheetTotalsComponent],
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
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
