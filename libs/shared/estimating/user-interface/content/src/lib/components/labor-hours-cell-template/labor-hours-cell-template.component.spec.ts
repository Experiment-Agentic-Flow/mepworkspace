import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { LaborHoursCellTemplateComponent } from './labor-hours-cell-template.component';
import { LaborOrigin } from '@hcworkspace/takeoff/estimate/model';
validateDevExtremeLicense();


class MockDxTemplateHost {
  setTemplate(e): void {
  }
}

describe('LaborHoursCellTemplateComponent', () => {
  let component: LaborHoursCellTemplateComponent;
  let fixture: ComponentFixture<LaborHoursCellTemplateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
        TranslocoLocaleModule,
        LaborHoursCellTemplateComponent,
      ],
      providers: [
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
        { provide: DxTemplateHost, useClass: MockDxTemplateHost },
      ],
      declarations: [],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborHoursCellTemplateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getUnitPath', () => {
    [null, undefined, ''].forEach((value) => {
      it(`should return default path when column is ${value}`, () => {
        expect(component.computeLaborUnitPath(value)).toBe('laborQuantity');
      });
    });

    it('should return default path when column dataField is not in the pathMap', () => {
      expect(component.computeLaborUnitPath('unknownField')).toBe('laborQuantity');
    });

    [
      { dataField: 'customLabor', expected: 'laborQuantity' },
      { dataField: 'laborHours', expected: 'laborQuantity' },
      { dataField: 'itemProps.laborHours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor2Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor3Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaNormal', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaDifficult', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaVeryDifficult', expected: 'itemProps.laborQuantity' },
    ].forEach((test) => {
      it(`should return mapped path for known dataField: ${test.dataField}`, () => {
        expect(component.computeLaborUnitPath(test.dataField)).toBe(test.expected);
      });
    });
  });

  describe('isCellManuallyChanged', () => {
    it('should return true when labor origin is user defined', () => {
      const cell = {
        column: { dataField: 'laborHours' },
        data: { laborOrigin: LaborOrigin.UserDefined },
      };

      expect(component.isCellManuallyChanged(cell)).toBe(true);
    });

    it('should return false when labor origin is not user defined', () => {
      const cell = {
        column: { dataField: 'laborHours' },
        data: {},
      };

      expect(component.isCellManuallyChanged(cell)).toBe(false);
    });
  });

  describe('getRowDataForGridCell', () => {
    it('should return original row data when data field is missing', () => {
      const rowData = { laborOrigin: LaborOrigin.UserDefined };
      const cell = {
        column: {},
        data: rowData,
      };

      const result = component.getRowDataForGridCell(cell);

      expect(result).toBe(rowData);
    });

    it('should append manually changed flag based on current column', () => {
      const cell = {
        column: { dataField: 'laborHours' },
        data: { laborOrigin: LaborOrigin.UserDefined, laborHours: 1.25 },
      };

      const result = component.getRowDataForGridCell(cell);

      expect(result).toEqual({
        laborOrigin: LaborOrigin.UserDefined,
        laborHours: 1.25,
        laborHoursManuallyChanged: true,
      });
    });
  });
});
