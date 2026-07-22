import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupingComponent } from './cable-grouping.component';
import {
  CableEntity,
  CableFacade,
  GroupingArrangement,
  ParallelCablesSettings,
  ParallelCablesSettingsOptions,
  spacingOpts,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CableArrangementUi } from '../cable-arrangement/cable-arrangement.ui';
import { CableGroupedCablesComponent } from '../cable-grouped-cables/cable-grouped-cables.component';
import { CableGroupedDeratingComponent } from '../cable-grouped-derating/cable-grouped-derating.component';
import { CableGroupedSpacingComponent } from '../cable-grouped-spacing/cable-grouped-spacing.component';
import { CableParallelCablesUi } from '../cable-parallel-cables/cable-parallel-cables.ui';
import { CableSupportUi } from '../cable-support/cable-support.ui';
import { provideMockStore } from '@ngrx/store/testing';
import {
  BooleanOptions,
  ElectableNumberWithOptions,
  NumberOptions,
  NumberWithOptions,
  SelectionOptions,
  SpacingOptions,
  SpacingOptionsMode,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { defNumberOptions } from '../../../test-setup';

describe('CableGroupingComponent', () => {
  let component: CableGroupingComponent;
  let fixture: ComponentFixture<CableGroupingComponent>;
  let paraCbl: ParallelCablesSettings = {
    noInParallel: 0,
    isSpacedMoreThanTwo: false,
  };

  let paraCblOpts: ParallelCablesSettingsOptions = {
    noInParallel: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    },
    isSpacedMoreThanTwo: {
      available: false,
      notAvailableReason: '',
    },
  };
  let grpNoInGrpOpts: NumberOptions = {
    minValue: 1,
    minValueInclusive: true,
    maxValue: 20,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    decimalPlaces: 0,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: '',
  };
  let grpSimOverloadOpts: BooleanOptions = {
    available: true,
    notAvailableReason: '',
  };
  let spcOpts: SelectionOptions<number> = {
    availableOptions: [
      {
        available: true,
        displayValue: '2',
        notAvailableReason: '',
        value: 2,
      },
    ],
    available: true,
    notAvailableReason: '',
  };

  let arrOpts: SelectionOptions<GroupingArrangement> = {
    availableOptions: [
      {
        available: true,
        displayValue: 'Horizontal Spaced',
        notAvailableReason: '',
        value: GroupingArrangement.HorizontalSpaced,
      },
    ],
    available: true,
    notAvailableReason: '',
  };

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
    parallelCables$: of({ noInParallel: 0, isSpacedMoreThanTwo: true }),
    fetchedParallelCablesSettingsOptions$: of(paraCblOpts),
    groupedNoInGroup$: of(1),
    groupedNoInGroupOpts$: of(grpNoInGrpOpts),
    groupedIsLiableToSimLoad$: of(true),
    groupedIsLiableToSimLoadOpts$: of(grpSimOverloadOpts),
    groupedNoOfSupportsOpts$: of(spcOpts),
    groupingArrangementOpts$: of(arrOpts),
    spacingOpts$: of(spacingOpts),
    updateGroupingValidationErrors(isValid: boolean, validationGroup: string, controlName: string): void {},
    noInParallelWithOptionsSignal: signal<NumberWithOptions>({ value: 15, options: defNumberOptions }),
    noInGroupWithOptionsSignal: signal<NumberWithOptions>({ value: 15, options: defNumberOptions }),
    spacingWithRangeOptionsSignal: signal<NumberWithOptions>({ value: 15, options: defNumberOptions }),
    overrideCgWithOptionsSignal: signal<ElectableNumberWithOptions>({
      value: 15,
      options: defNumberOptions,
      elected: false,
    }),
    overrideCg$: of(1),
    inputEnabledSignal: signal(true),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CableGroupingComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
