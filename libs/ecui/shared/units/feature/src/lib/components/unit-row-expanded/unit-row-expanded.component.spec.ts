import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitRowExpandedComponent } from './unit-row-expanded.component';
import { Unit as UnitVM } from '@hcworkspace/ecui/shared/units/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EditingUnitRow } from '@hcworkspace/ecui/shared/units/data-access';
import { BsComboBoxComponent, MoreMenuComponent, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';

describe('UnitsRowExpandedComponent', () => {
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
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ],
      declarations: [UnitRowExpandedComponent, MockComponent(MoreMenuComponent), BsComboBoxComponent, TextInputComponent, TextInputErrorComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowExpandedComponent);
    component = fixture.componentInstance;
    component.unitRow = new EditingUnitRow();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.unitRow.sourceValueLogic.isFloatingPointThrowError).toBeFalsy();
  });

  it('Should check source value', () => {
    component.unitRow.sourceValueLogic.validateBlur();
    expect(component.unitRow.sourceValueLogic.value).toBe('1');

    component.unitRow.sourceValueLogic.setInitialValue('0');
    component.unitRow.sourceValueLogic.validateBlur();
    expect(component.unitRow.sourceValueLogic.value).toBe('1');
  });

  it('Should check target value', () => {
    component.unitRow.targetValueLogic.validateBlur();
    expect(component.unitRow.targetValueLogic.value).toBe('1');

    component.unitRow.targetValueLogic.setInitialValue('0');
    component.unitRow.targetValueLogic.validateBlur();
    expect(component.unitRow.targetValueLogic.value).toBe('1');
  });

  it('Should have right id for Default Conversion Unit', () => {
    const conversionUnitCode = 'ft';
    component.onSetConversionUnit(conversionUnitCode);
    expect(component.unitRow.defaultConversionUnitCode).toBe(conversionUnitCode);
  })

  it('Should have right id for Target Unit', () => {
    component.unitRow.unit = new UnitVM();
    component.unitRow.unit.id = '1';
    spyOn(component.fieldChanges, 'emit');
    const targetUnitId = '1';
    component.onSetTargetUnit(targetUnitId);
    expect(component.unitRow.targetUnitID).toBe(targetUnitId);
    expect(component.fieldChanges.emit).toHaveBeenCalled();
  })
});
