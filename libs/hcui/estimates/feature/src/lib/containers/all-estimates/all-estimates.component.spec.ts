import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimatesComponent } from './all-estimates.component';


describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;

  beforeEach(async() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [AllEstimatesComponent],
      providers: [
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AllEstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
