import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateDirective, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';
import { WbsCellTemplateComponent } from './wbs-cell-template.component';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsCellTemplateExtensions } from './wbs-cell-template.extensions';
import { MockComponent, MockDirective } from 'ng-mocks';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-wbs-cell [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied"> </mep-wbs-cell>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: any;
  isGroupingApplied: boolean;
}

describe('WbsCellTemplateComponent', () => {
  let wrapperComponent: WrapperComponent;
  let wrapperFixture: ComponentFixture<WrapperComponent>;
  let mockEstimatesApi: Partial<HcuiEstimatesApi>;

  const mockWbsTree = {
    id: 'tree-1',
    name: 'Work Breakdown',
    color: '#FF0000',
    forestId: 'forest-1',
    nodes: [],
  };

  const cellData = {
    id: '1',
    catalog: 'Custom',
    workBreakdown1: 'Test WBS',
  };

  beforeEach(async () => {
    mockEstimatesApi = {
      getEstimateWbsTreeByName: jest.fn().mockReturnValue(mockWbsTree),
    };

    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, WbsCellTemplateComponent],
      declarations: [WrapperComponent],
      providers: [
        provideNgReflectAttributes(),
        { provide: HcuiEstimatesApi, useFactory: () => mockEstimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    wrapperFixture = TestBed.createComponent(WrapperComponent);
    wrapperComponent = wrapperFixture.componentInstance;
    wrapperComponent.extensionMethods = {};
    wrapperComponent.dataSource = [{ ...cellData }];
    wrapperComponent.columns = [
      {
        dataField: 'workBreakdown1',
        cellTemplate: WbsCellTemplateComponent.templateName,
      },
    ];
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('ReadOnly', () => {
    it('should style the cell to be read only when isWbsCellReadOnly extension returns true', fakeAsync(() => {
      wrapperComponent.extensionMethods = { isWbsCellReadOnly: () => true } as WbsCellTemplateExtensions;

      wrapperFixture.detectChanges();
      tick(100);

      const readOnlyCell = wrapperFixture.nativeElement.querySelector('.read-only-cell');
      expect(readOnlyCell).toBeTruthy();
      expect(readOnlyCell.classList.contains('read-only-cell')).toBe(true);
    }));

    it('should NOT style the cell to be read only when isWbsCellReadOnly extension returns false', fakeAsync(() => {
      wrapperComponent.extensionMethods = { isWbsCellReadOnly: () => false } as WbsCellTemplateExtensions;

      wrapperFixture.detectChanges();
      tick(100);

      const readOnlyCell = wrapperFixture.nativeElement.querySelector('.read-only-cell');
      expect(readOnlyCell).toBeNull;
    }));
  });

  describe('Wbs Chip', () => {
    it('should display chip with tag value', fakeAsync(() => {
      wrapperFixture.detectChanges();
      tick(100);

      const mepChipElement = wrapperFixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeTruthy();
      expect(mepChipElement.textContent.trim()).toBe(cellData.workBreakdown1);
    }));

    it('should NOT display chip when value is specified to be hidden', fakeAsync(() => {
      wrapperComponent.extensionMethods = { isWbsCellHidden: () => true };

      wrapperFixture.detectChanges();
      tick(100);

      const mepChipElement = wrapperFixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeNull();
    }));

    it('should NOT display chip when no tag value exists', fakeAsync(() => {
      wrapperComponent.dataSource[0].workBreakdown1 = null;
      wrapperFixture.detectChanges();
      tick(100);

      const mepChipElement = wrapperFixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeNull();
    }));

    it('should apply correct color from WBS tree', fakeAsync(() => {
      wrapperFixture.detectChanges();
      tick(100);

      const mepChipElement = wrapperFixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement.getAttribute('ng-reflect-color')).toBe(mockWbsTree.color);
      expect(mepChipElement.getAttribute('ng-reflect-border-color')).toBe(mockWbsTree.color);
    }));

    it('should not be clearable', fakeAsync(() => {
      wrapperFixture.detectChanges();
      tick(100);

      const mepChipElement = wrapperFixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeTruthy();
      expect(mepChipElement.getAttribute('ng-reflect-show-clear-button')).toBe('false');
    }));
  });

  describe('Cell Info Caching', () => {
    let fixture;
    let wbsCellComponent;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [WbsCellTemplateComponent],
        declarations: [WrapperComponent, MockComponent(ChipComponent), MockDirective(DxTemplateDirective)],
        providers: [provideNgReflectAttributes(), { provide: HcuiEstimatesApi, useFactory: () => mockEstimatesApi }],
      }).compileComponents();

      fixture = TestBed.createComponent(WbsCellTemplateComponent);
      wbsCellComponent = fixture.componentInstance;
      wbsCellComponent.extensionMethods = {};
      fixture.detectChanges();
    });

    it('should cache cell info and reuse it on repeated access', () => {
      const mockCell = {
        data: { id: 'test-id', workBreakdown1: 'Test Tag' },
        column: { dataField: 'workBreakdown1' },
      };

      // First access - should call estimateApi and create cached signal
      const cellInfo1 = wbsCellComponent.getCellInfo(mockCell);

      const info1 = cellInfo1();
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledTimes(1);
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('Work Breakdown');

      // Verify the returned signal has correct values
      expect(info1.color).toBe(mockWbsTree.color);
      expect(info1.isTagValueHidden).toBe(false);
      expect(info1.isReadOnly).toBe(false);

      // Second access - should return cached signal WITHOUT calling estimateApi again
      const cellInfo2 = wbsCellComponent.getCellInfo(mockCell);
      cellInfo2();
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledTimes(1); // Still only 1 call
      expect(cellInfo2).toBe(cellInfo1); // Same signal instance

      // Third access - verify cache is stable
      const cellInfo3 = wbsCellComponent.getCellInfo(mockCell);
      cellInfo3();
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledTimes(1);
      expect(cellInfo3).toBe(cellInfo1);
    });

    it('should create separate cache entries for different cells', () => {
      const mockCell1 = {
        data: { id: 'test-id-1', workBreakdown1: 'Tag 1' },
        column: { dataField: 'workBreakdown1' },
      };

      const mockCell2 = {
        data: { id: 'test-id-2', workBreakdown1: 'Tag 2' },
        column: { dataField: 'workBreakdown1' },
      };

      const mockCell3 = {
        data: { id: 'test-id-1', workBreakdown2: 'Tag 3' },
        column: { dataField: 'workBreakdown2' },
      };

      // Access different cells - each should get its own cache entry
      const cellInfo1 = wbsCellComponent.getCellInfo(mockCell1);
      const cellInfo2 = wbsCellComponent.getCellInfo(mockCell2);
      const cellInfo3 = wbsCellComponent.getCellInfo(mockCell3);

      // All three should be different signal instances
      expect(cellInfo1).not.toBe(cellInfo2);
      expect(cellInfo1).not.toBe(cellInfo3);
      expect(cellInfo2).not.toBe(cellInfo3);

      // Accessing cell1 again should return the same cached signal
      const cellInfo1Again = wbsCellComponent.getCellInfo(mockCell1);
      expect(cellInfo1Again).toBe(cellInfo1);
    });

    it('should return undefined if the wbs category does not exists', () => {
      // Modify mock to return undefined
      (mockEstimatesApi.getEstimateWbsTreeByName as jest.Mock).mockReturnValueOnce(undefined);
      const mockCell = {
        data: { id: 'test-id', workBreakdown1: 'Test Tag' },
        column: { dataField: 'workBreakdown1' },
      };
      const cellInfo = wbsCellComponent.getCellInfo(mockCell);
      const info = cellInfo();
      expect(info).toBeUndefined();
      expect(mockEstimatesApi.getEstimateWbsTreeByName).toHaveBeenCalledWith('Work Breakdown');
    });
  });
});
