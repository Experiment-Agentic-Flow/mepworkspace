import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableGroupedCablesComponent } from './cable-grouped-cables.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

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
    additionalInfo: null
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
    updateGroupingValidationErrors(isValid: boolean, validationGroup:string, controlName: string): void { }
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
