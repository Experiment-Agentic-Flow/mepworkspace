import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedSpacingComponent } from './cable-grouped-spacing.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import {
  NumberWithOptions,
  SpacingOptions,
  SpacingOptionsMode,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { defNumberOptions } from '../../../test-setup';

describe('CableGroupedSpacingComponent', () => {
  let component: CableGroupedSpacingComponent;
  let fixture: ComponentFixture<CableGroupedSpacingComponent>;
  let spacingOpts: SpacingOptions = {
    available: true,
    notAvailableReason: '',
    mode: SpacingOptionsMode.Range,
    selectionOptions: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    rangeOptions: {
      minValue: 0.1,
      minValueInclusive: true,
      maxValue: 0.6,
      maxValueInclusive: true,
      available: true,
      notAvailableReason: '',
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0.1,
      additionalInfo: '',
    },
  };
  let cableFacade: Partial<CableFacade> = {
    spacing$: of(0.25),
    spacingOpts$: of(spacingOpts),
    inputEnabledSignal: signal(true),
    spacingWithRangeOptionsSignal: signal<NumberWithOptions>({ value: 1, options: defNumberOptions }),
    updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableGroupedSpacingComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedSpacingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
