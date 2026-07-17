import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { EditingUnitRow, Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import {
  BsComboBoxComponent,
  MoreMenuComponent,
  TextInputComponent,
  TextInputErrorComponent,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { UnitRowExpandedComponent } from './unit-row-expanded.component';

describe('UnitRowExpandedComponent', () => {
  let component: UnitRowExpandedComponent;
  let fixture: ComponentFixture<UnitRowExpandedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        UnitRowExpandedComponent,
        MockComponent(MoreMenuComponent),
        BsComboBoxComponent,
        TextInputComponent,
        TextInputErrorComponent,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(UnitRowExpandedComponent);
    component = fixture.componentInstance;
    component.unitRow = new EditingUnitRow();
    fixture.detectChanges();
  });

  describe('ngOnInit', () => {
    it('should set isFloatingPointThrowError to false when initialized', () => {
      expect(component).toBeTruthy(); // COVERAGE_ONLY
      expect(component.unitRow.sourceValueLogic.isFloatingPointThrowError).toBeFalsy();
    });
  });

  describe('validateSourceValueBlur', () => {
    it('should set source value to 1 and return true when value is absent or zero', () => {
      const resultNoValue = component.unitRow.sourceValueLogic.validateBlur();
      expect(component.unitRow.sourceValueLogic.value).toBe('1');
      expect(resultNoValue).toBe(true);

      component.unitRow.sourceValueLogic.setInitialValue('0');
      const resultZeroValue = component.unitRow.sourceValueLogic.validateBlur();
      expect(component.unitRow.sourceValueLogic.value).toBe('1');
      expect(resultZeroValue).toBe(true);

      component.unitRow.sourceValueLogic.setInitialValue('5');
      component.unitRow.sourceValueLogic.validateBlur();
      expect(component.unitRow.sourceValueLogic.value).toBe('5');
    });
  });

  describe('validateTargetValueBlur', () => {
    it('should set target value to 1 and return true when value is absent or zero', () => {
      const resultNoValue = component.unitRow.targetValueLogic.validateBlur();
      expect(component.unitRow.targetValueLogic.value).toBe('1');
      expect(resultNoValue).toBe(true);

      component.unitRow.targetValueLogic.setInitialValue('0');
      const resultZeroValue = component.unitRow.targetValueLogic.validateBlur();
      expect(component.unitRow.targetValueLogic.value).toBe('1');
      expect(resultZeroValue).toBe(true);

      component.unitRow.targetValueLogic.setInitialValue('5');
      component.unitRow.targetValueLogic.validateBlur();
      expect(component.unitRow.targetValueLogic.value).toBe('5');
    });
  });

  describe('onSetConversionUnit', () => {
    it('should update defaultConversionUnitCode and not emit fieldChanges when unit is new', () => {
      jest.spyOn(component.fieldChanges, 'emit');
      const conversionUnitCode = 'ft';
      component.onSetConversionUnit(conversionUnitCode);
      expect(component.unitRow.defaultConversionUnitCode).toBe(conversionUnitCode);
      expect(component.fieldChanges.emit).not.toHaveBeenCalled();
    });
  });

  describe('onSetTargetUnit', () => {
    it('should update the target unit id and emit fieldChanges when a target unit is selected', () => {
      component.unitRow.unit = new UnitVM();
      component.unitRow.unit.id = '1';
      jest.spyOn(component.fieldChanges, 'emit');
      const targetUnitId = '1';
      component.onSetTargetUnit(targetUnitId);
      expect(component.unitRow.targetUnitID).toBe(targetUnitId);
      expect(component.fieldChanges.emit).toHaveBeenCalledTimes(1);
    });
  });
});
