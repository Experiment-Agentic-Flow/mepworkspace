import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { AllEstimatesComponent } from './all-estimates.component';


describe('AllEstimatesComponent', () => {
  let component: AllEstimatesComponent;
  let fixture: ComponentFixture<AllEstimatesComponent>;

  beforeEach(async() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AllEstimatesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
