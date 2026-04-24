import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { EditingUnitRow, Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComboBoxComponent, MoreMenuComponent, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { UnitRowExpandedComponent } from './unit-row-expanded.component';

describe('UnitRowExpandedComponent', () => {
  let component: UnitRowExpandedComponent;
  let fixture: ComponentFixture<UnitRowExpandedComponent>;

  beforeEach(async() => {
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
          }
        }),
        TranslocoLocaleModule,
        UnitRowExpandedComponent, MockComponent(MoreMenuComponent), BsComboBoxComponent, TextInputComponent, TextInputErrorComponent,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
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
    it('should set the source value to 1 when no value is present', () => {
      component.unitRow.sourceValueLogic.validateBlur();
      expect(component.unitRow.sourceValueLogic.value).toBe('1');

      component.unitRow.sourceValueLogic.setInitialValue('0');
      component.unitRow.sourceValueLogic.validateBlur();
      expect(component.unitRow.sourceValueLogic.value).toBe('1');
    });
  });

  describe('validateTargetValueBlur', () => {
    it('should set the target value to 1 when no value is present', () => {
      component.unitRow.targetValueLogic.validateBlur();
      expect(component.unitRow.targetValueLogic.value).toBe('1');

      component.unitRow.targetValueLogic.setInitialValue('0');
      component.unitRow.targetValueLogic.validateBlur();
      expect(component.unitRow.targetValueLogic.value).toBe('1');
    });
  });

  describe('onSetConversionUnit', () => {
    it('should update the default conversion unit code when a conversion unit is selected', () => {
      const conversionUnitCode = 'ft';
      component.onSetConversionUnit(conversionUnitCode);
      expect(component.unitRow.defaultConversionUnitCode).toBe(conversionUnitCode);
    });
  });

  describe('onSetTargetUnit', () => {
    it('should update the target unit id and emit field changes when a target unit is selected', () => {
      component.unitRow.unit = new UnitVM();
      component.unitRow.unit.id = '1';
      jest.spyOn(component.fieldChanges, 'emit');
      const targetUnitId = '1';
      component.onSetTargetUnit(targetUnitId);
      expect(component.unitRow.targetUnitID).toBe(targetUnitId);
      expect(component.fieldChanges.emit).toHaveBeenCalled();
    });
  });
});
