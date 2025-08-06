import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableParallelCablesUi } from './cable-parallel-cables.ui';
import { CableFacade, ParallelCablesSettings, ParallelCablesSettingsOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable, of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';
import { NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { defNumberOptions } from '../../../test';

describe('CableParallelCablesUi', () => {
  let component: CableParallelCablesUi;
  let fixture: ComponentFixture<CableParallelCablesUi>;
  let parallelCables : ParallelCablesSettings = { isSpacedMoreThanTwo: true, noInParallel: 3}
  let parallelCablesOpts: ParallelCablesSettingsOptions = {isSpacedMoreThanTwo: { available: true, notAvailableReason: "" },
noInParallel: {additionalInfo: "", available: true, decimalPlaces: 2, maxValue: 10, maxValueInclusive: true, minValue: 2, minValueInclusive: true, notAvailableReason: "", selectAlternativeStep: 1, preferredAlternativeValue: 2}
}
  let cableFacade : Partial<CableFacade> = {
    parallelCables$: of(parallelCables),
    fetchedParallelCablesSettingsOptions$ : of(parallelCablesOpts),
    inputEnabledSignal: signal(true),
    noInParallelWithOptionsSignal: signal<NumberWithOptions>({value: 1, options: defNumberOptions}),
    updateGroupingValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void { },
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableParallelCablesUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })],

      providers: [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CableParallelCablesUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
