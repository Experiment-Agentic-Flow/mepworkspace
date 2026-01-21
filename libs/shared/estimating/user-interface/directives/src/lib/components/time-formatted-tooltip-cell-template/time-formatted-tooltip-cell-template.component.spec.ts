import { Component, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MEPTimeFormattedTooltipDirective } from '../mep-time-formatted-tooltip.directive';
import { TimeFormattedTooltipCellTemplateComponent } from './time-formatted-tooltip-cell-template.component';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <div
        *dxTemplate="let cell of 'mepTimeFormattedTooltip'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [ngClass]="{
        'cell-value-manually-changed': isCellManuallyChanged(cell)
      }"
      mepTimeFormattedTooltip
      [cellValue]="cell.value"
      [gridRowData]="cell.data"
      [unitPropertyPath]="getUnitPath(cell.column)"
      >
      {{ cell.text | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}</div>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('TimeFormattedTooltipCellTemplateComponent', () => {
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
      ],
      providers: [provideTranslocoLocale(), DxTemplateHost,
        provideZoneChangeDetection()
      ],
      declarations: [WrapperComponent, TimeFormattedTooltipCellTemplateComponent, MEPTimeFormattedTooltipDirective],
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('getUnitPath', () => {
    let component;
    beforeEach(() => {
      component = new TimeFormattedTooltipCellTemplateComponent();
    });

    [null, undefined].forEach((value) => {
      it(`should return default path when column is ${value}`, () => {
        expect(component.getUnitPath(value)).toBe('laborQuantity');
      });
    });

    it('should return default path when column has no dataField property', () => {
      const column = { someOtherProp: 'value' };
      expect(component.getUnitPath(column)).toBe('laborQuantity');
    });

    it('should return default path when column dataField is not in the pathMap', () => {
      const column = { dataField: 'unknownField' };
      expect(component.getUnitPath(column)).toBe('laborQuantity');
    });

    [
      { dataField: 'customLabor', expected: 'laborQuantity' },
      { dataField: 'laborHours', expected: 'laborQuantity' },
      { dataField: 'itemProps.laborHours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor2Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.labor3Hours', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaNormal', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaDifficult', expected: 'itemProps.laborQuantity' },
      { dataField: 'itemProps.necaVeryDifficult', expected: 'itemProps.laborQuantity' }
    ].forEach(test => {
      it('should return mapped path for known dataFields', () => {
        const column = { dataField: test.dataField };
        expect(component.getUnitPath(column)).toBe(test.expected);
      });
    });
  });
});
