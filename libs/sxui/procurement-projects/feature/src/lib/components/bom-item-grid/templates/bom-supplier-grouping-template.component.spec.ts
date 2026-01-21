import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { BomSupplierGroupingTemplateComponent } from './bom-supplier-grouping-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-bom-supplier-grouping-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-bom-supplier-grouping-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('BomSupplierGroupingTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        DxDataGridModule
      ],
      declarations: [BomSupplierGroupingTemplateComponent, WrapperComponent],
      providers: [
        provideZoneChangeDetection()
      ]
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
        cellTemplate: 'customBomGroupCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#customBomGroupCellTemplate'
    ) as HTMLDivElement;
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
        cellTemplate: 'customBomGroupCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '#customBomGroupCellTemplate'
    ) as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('procurementProjects.projectDetails.bomGrid.grouping.noSupplier');
  }));
});
