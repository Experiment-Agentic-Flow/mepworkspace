import { DiscountMultiplierCellTemplateComponent } from './discount-multiplier-cell-template.component';
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateModule, DxTemplateHost } from 'devextreme-angular';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

// @Component({
//   template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
//     <dxi-column
//       dataField="discountMultiplier"
//       caption="Discount Multiplier"
//       cellTemplate="summaryDiscountMultiplierTemplate"
//     ></dxi-column>
//     <mep-summary-discount-multiplier-cell-template
//       [extensionMethods]="extensionMethods"
//       [isGroupingApplied]="isGroupingApplied"
//     ></mep-summary-discount-multiplier-cell-template>
//   </dx-data-grid>`,
//   standalone: false,
// })
// class WrapperComponent {
//   dataSource = [
//     {
//       discountMultiplier: 1.1234,
//       unitPrice: 1.354,
//     },
//   ];
//   extensionMethods: MEPExtensionMethods;
//   isGroupingApplied: boolean;
// }

describe('DiscountMultiplierCellTemplateComponent', () => {
  let component: DiscountMultiplierCellTemplateComponent;
  let fixture: ComponentFixture<DiscountMultiplierCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DiscountMultiplierCellTemplateComponent,
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideTranslocoLocale(), DxTemplateHost],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  const testCases = [
    { unitPrice: 10, catalog: 'NonTypical', expected: true },
    { unitPrice: 0, catalog: 'NonTypical', expected: false },
    { unitPrice: 10, catalog: 'Typical', expected: false },
    { unitPrice: 0, catalog: 'Typical', expected: false },
  ];

  beforeEach(() => {
    fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should bold cell text if net price value is manually changed and grouping not applied', fakeAsync(() => {
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = { isCellManuallyChanged: () => true };
    fixture.detectChanges();
    tick(100);

    const cellNotication = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellNotication.classList).toContain('cell-value-manually-changed');
  }));

  it('should add read only cell class if unit price is zero', fakeAsync(() => {
    fixture.componentInstance.dataSource = [
      {
        discountMultiplier: 1.1234,
        unitPrice: 0,
      },
    ];
    fixture.detectChanges();
    tick(100);

    const cellNotication = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellNotication.classList).toContain('read-only-cell');
  }));

  it('should show three decimal places of cell value', fakeAsync(() => {
    fixture.detectChanges();
    tick(100);

    const cellNotication = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellNotication.textContent.trim()).toEqual('1.123');
  }));

  describe('displayCellWithValue', () => {
    testCases.forEach((testCase) => {
      it(`should return ${testCase.expected} when unitPrice is ${testCase.unitPrice} and catalog is ${testCase.catalog}`, () => {
        // Create a minimal TestBed with required providers for standalone component
        const testFixture = TestBed.configureTestingModule({
          imports: [DiscountMultiplierCellTemplateComponent, TranslocoLocaleModule],
          providers: [provideTranslocoLocale(), DxTemplateHost],
          schemas: [NO_ERRORS_SCHEMA],
        });
        const fixture = testFixture.createComponent(DiscountMultiplierCellTemplateComponent);
        const cell = { data: { unitPrice: testCase.unitPrice, catalog: testCase.catalog } };

        const response = fixture.componentInstance.displayCellWithValue(cell);

        expect(response).toEqual(testCase.expected);
      });
    });
  });
});
