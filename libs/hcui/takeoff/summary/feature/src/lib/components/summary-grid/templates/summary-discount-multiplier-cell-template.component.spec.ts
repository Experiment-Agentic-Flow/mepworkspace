import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { SummaryDiscountMultiplierCellTemplateComponent } from './summary-discount-multiplier-cell-template.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="discountMultiplier"
      caption="Discount Multiplier"
      cellTemplate="summaryDiscountMultiplierTemplate"
    ></dxi-column>
    <mep-summary-discount-multiplier-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-summary-discount-multiplier-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      discountMultiplier: 1.1234,
      unitPrice: 1.354,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('SummaryDiscountMultiplierCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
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
      declarations: [WrapperComponent, SummaryDiscountMultiplierCellTemplateComponent],
      providers: [provideTranslocoLocale()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should bold cell text if net price value is manually changed and grouping not applied', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.componentInstance.isGroupingApplied = false;
    fixture.componentInstance.extensionMethods = { isCellManuallyChanged: () => true };
    fixture.detectChanges();
    tick(100);

    const cellNotication = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellNotication.classList).toContain('cell-value-manually-changed');
  }));

  it('should add read only cell class if unit price is zero', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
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
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellNotication = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellNotication.textContent.trim()).toEqual('1.123');
  }));
});
