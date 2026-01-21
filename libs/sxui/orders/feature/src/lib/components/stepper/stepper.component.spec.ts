import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StepperComponent } from "./stepper.component";

describe('StepperComponent', () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;
  const steps = [
    {
      active: true,
      num: 1,
      text: 'orders.orderItems.orderTitle (1)',
      splitter: true
    },
    {
      active: false,
      num: 2,
      text: 'orders.orderItems.addressDetails',
    }
  ];

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [StepperComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set and emit active step on changeActive call', () => {
    const selectedStepSpy = spyOn(component.selectedStep, 'emit');
    component.steps = steps;
    component.changeActive(2);

    expect(component.steps[0].active).toBeFalse();
    expect(component.steps[1].active).toBeTrue();
    expect(selectedStepSpy).toHaveBeenCalledWith(2);
  });
});
