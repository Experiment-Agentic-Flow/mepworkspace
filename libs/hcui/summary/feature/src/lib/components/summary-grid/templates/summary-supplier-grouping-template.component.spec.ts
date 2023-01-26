import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { SummarySupplierGroupingTemplateComponent } from './summary-supplier-grouping-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-summary-supplier-grouping-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    >
    </mep-summary-supplier-grouping-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('SummarySupplierGroupingTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxDataGridModule],
      declarations: [SummarySupplierGroupingTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('#customSupplierGroupCellTemplate') as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('test');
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

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('#customSupplierGroupCellTemplate') as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('en.summary.grouping.noSupplier');
  }));
});
