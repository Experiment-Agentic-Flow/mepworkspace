import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { SummarySupplierGroupingTemplateComponent } from './summary-supplier-grouping-template.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-summary-supplier-grouping-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    >
    </mep-summary-supplier-grouping-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('SummarySupplierGroupingTemplateComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxDataGridModule,
      ],
      declarations: [SummarySupplierGroupingTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should return the displayValue when supplier is defined', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const rowData = { supplier: 'test' };
    component.dataSource = [rowData];
    component.columns = [
      {
        dataField: 'supplier',
        cellTemplate: 'customSupplierGroupCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#customSupplierGroupCellTemplate'
    ) as HTMLDivElement;
    expect(cellTemplate.innerHTML.trim()).toEqual('test');
  }));

  it('should return "No Supplier" when Supplier is undefined', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const rowData = { supplier: null };
    component.dataSource = [rowData];
    component.columns = [
      {
        dataField: 'supplier',
        cellTemplate: 'customSupplierGroupCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#customSupplierGroupCellTemplate'
    ) as HTMLDivElement;
    expect(cellTemplate.innerHTML.trim()).toEqual('summary.grouping.noSupplier');
  }));
});
