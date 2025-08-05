import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedCablesComponent } from './cable-grouped-cables.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { BooleanOptions, NumberOptions, NumberWithOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { signal } from '@angular/core';
import { defNumberOptions } from '../../../test';

describe('CableGroupedCablesComponent', () => {
  let component: CableGroupedCablesComponent;
  let fixture: ComponentFixture<CableGroupedCablesComponent>;
  let grpNoInGrpOpts : NumberOptions = {
    minValue: 1,
    minValueInclusive: true,
    maxValue: 20,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    decimalPlaces: 0,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: ''
  }
  let grpSimOverloadOpts : BooleanOptions = {
    available: true,
    notAvailableReason: ''
  }
  let cableFacade : Partial<CableFacade> = {
    groupedNoInGroup$: of(1),
    groupedNoInGroupOpts$: of(grpNoInGrpOpts),
    groupedIsLiableToSimLoad$: of(true),
    groupedIsLiableToSimLoadOpts$: of(grpSimOverloadOpts),
     inputEnabledSignal: signal(true),
    updateGroupingValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void { },
    noInGroupWithOptionsSignal: signal<NumberWithOptions>({value: 1, options: defNumberOptions})
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableGroupedCablesComponent, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    }).compileComponents();

    fixture = TestBed.createComponent(CableGroupedCablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
