import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitRowExpandedComponent } from './unit-row-expanded.component';
import { Unit as UnitVM } from 'libs/units/src/lib/models/viewmodel/unit';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EditingUnitRow } from '../../models/units-model';

describe('UnitsRowExpandedComponent', () => {
  let component: UnitRowExpandedComponent;
  let fixture: ComponentFixture<UnitRowExpandedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ],
      declarations: [UnitRowExpandedComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowExpandedComponent);
    component = fixture.componentInstance;
    component.unit = new EditingUnitRow();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.unit.sourceValueLogic.isFloatingPointThrowError).toBeFalsy();
  });

  it('Should check source value', () => {
    component.unit.sourceValueLogic.validateBlur();
    expect(component.unit.sourceValueLogic.value).toBe('1');

    component.unit.sourceValueLogic.setInitialValue('0');
    component.unit.sourceValueLogic.validateBlur();
    expect(component.unit.sourceValueLogic.value).toBe('1');
  });

  it('Should check target value', () => {
    component.unit.targetValueLogic.validateBlur();
    expect(component.unit.targetValueLogic.value).toBe('1');

    component.unit.targetValueLogic.setInitialValue('0');
    component.unit.targetValueLogic.validateBlur();
    expect(component.unit.targetValueLogic.value).toBe('1');
  });

  it('Should have right id for Default Conversion Unit', () => {
    let conversionUnitId = '1';
    component.onSetConversionUnit(conversionUnitId);
    expect(component.unit.defaultConversionUnitID).toBe(conversionUnitId);
  })

  it('Should have right id for Target Unit', () => {
    component.unit.unit = new UnitVM();
    component.unit.unit.id = '1';
    spyOn(component.onFieldChanges, 'emit');
    let targetUnitId = '1';
    component.onSetTargetUnit(targetUnitId);
    expect(component.unit.targetUnitID).toBe(targetUnitId);
    expect(component.onFieldChanges.emit).toHaveBeenCalled();
  })

  it('Should check decimal only', () => {
    expect(component.numericWithDecimalOnly({ which: 46 })).toBeTruthy();
    expect(component.numericWithDecimalOnly({ keyCode: 26 })).toBeTruthy();
    expect(component.numericWithDecimalOnly( { which: 49 })).toBeTruthy();
    expect(component.numericWithDecimalOnly({ keyCode: 32 })).toBeFalsy();
    expect(component.numericWithDecimalOnly({ which: 58 })).toBeFalsy();
  })
});
