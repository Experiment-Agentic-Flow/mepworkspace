import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedDeratingComponent } from './cable-grouped-derating.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import {
  BooleanOptions,
  ElectableNumberWithOptions,
  NumberOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { defNumberOptions } from '../../../test-setup';

describe('CableGroupedDeratingComponent', () => {
  let component: CableGroupedDeratingComponent;
  let fixture: ComponentFixture<CableGroupedDeratingComponent>;
  let overrideCgOpts: NumberOptions = {
    minValue: 0.1,
    minValueInclusive: true,
    maxValue: 2,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    decimalPlaces: 0,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0.1,
    additionalInfo: '',
  };
  let shouldOverrideCgOpts: BooleanOptions = {
    available: true,
    notAvailableReason: '',
  };

  let cableFacade: Partial<CableFacade> = {
    calculatedCg$: of(0.3),
    overrideCg$: of(1.2),
    overrideCgOpts$: of(overrideCgOpts),
    shouldOverrideCg$: of(false),
    shouldOverrideCgOpts$: of(shouldOverrideCgOpts),
    inputEnabledSignal: signal(true),
    overrideCgWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableGroupedDeratingComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedDeratingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
