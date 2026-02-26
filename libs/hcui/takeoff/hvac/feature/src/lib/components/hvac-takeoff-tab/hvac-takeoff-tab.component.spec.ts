import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormGroup, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffMeasureComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { HvacTakeoffTabComponent } from './hvac-takeoff-tab.component';

describe('HvacTakeoffTabComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StoreModule.forRoot({}),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [
        HvacTakeoffTabComponent,
        MockComponent(TakeoffMeasureComponent),
        MockComponent(WbsExtendedSelectionComponent),
      ],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  const setupFixture = () => {
    const fixture = TestBed.createComponent(HvacTakeoffTabComponent);
    const component = fixture.componentInstance;
    component.takeoffForm = new FormGroup([]);
    fixture.detectChanges();
    return fixture;
  };

  it('should create', () => {
    const fixture = setupFixture();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set the detail formGroup to the inputted takeoff form', () => {
    const fixture = setupFixture();
    fixture.detectChanges();

    const formDirective = fixture.debugElement.query(By.directive(FormGroupDirective)).injector.get(FormGroupDirective);

    expect(formDirective.form).toBe(fixture.componentInstance.takeoffForm);
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const fixture = setupFixture();
      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(fixture.componentInstance.takeoffForm);
    });
  });

  describe('TakeoffMeasureComponent', () => {
    it('should display the measure type and set to read only', () => {
      const fixture = setupFixture();

      const measureTypeComponent = fixture.debugElement
        .query(By.directive(TakeoffMeasureComponent))
        .injector.get(TakeoffMeasureComponent);

      expect(measureTypeComponent.isMeasureTypeReadOnly).toBe(true);
    });
  });
});
