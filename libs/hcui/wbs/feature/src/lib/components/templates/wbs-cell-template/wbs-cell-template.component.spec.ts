import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';
import { WbsCellTemplateComponent } from './wbs-cell-template.component';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsCellTemplateExtensions } from './wbs-cell-template.extensions';
import { MockComponent } from 'ng-mocks';
import { ChipComponent } from '@hcworkspace/ecui/ui-common';
import { By } from '@angular/platform-browser';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-wbs-cell [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied"> </mep-wbs-cell>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: any;
  isGroupingApplied: boolean;
}

describe('WbsCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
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
      declarations: [WrapperComponent, MockComponent(ChipComponent)],
      providers: [provideNgReflectAttributes(), { provide: HcuiEstimatesApi, useFactory: () => mockEstimatesApi }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    component.extensionMethods = {};
    component.dataSource = [{ ...cellData }];
    component.columns = [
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
      component.extensionMethods = { isWbsCellReadOnly: () => true } as WbsCellTemplateExtensions;

      fixture.detectChanges();
      tick(100);

      const readOnlyCell = fixture.nativeElement.querySelector('.read-only-cell');
      expect(readOnlyCell).toBeTruthy();
      expect(readOnlyCell.classList.contains('read-only-cell')).toBe(true);
    }));

    it('should NOT style the cell to be read only when isWbsCellReadOnly extension returns false', fakeAsync(() => {
      component.extensionMethods = { isWbsCellReadOnly: () => false } as WbsCellTemplateExtensions;

      fixture.detectChanges();
      tick(100);

      const readOnlyCell = fixture.nativeElement.querySelector('.read-only-cell');
      expect(readOnlyCell).toBeNull;
    }));
  });

  describe('Wbs Chip', () => {
    it('should display chip with tag value', fakeAsync(() => {
      fixture.detectChanges();
      tick(100);

      const mepChipElement = fixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeTruthy();
      expect(mepChipElement.textContent.trim()).toBe(cellData.workBreakdown1);
    }));

    it('should NOT display chip when value is specified to be hidden', fakeAsync(() => {
      component.extensionMethods = { isWbsCellHidden: () => true };

      fixture.detectChanges();
      tick(100);

      const mepChipElement = fixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeNull();
    }));

    it('should NOT display chip when no tag value exists', fakeAsync(() => {
      component.dataSource[0].workBreakdown1 = null;
      fixture.detectChanges();
      tick(100);

      const mepChipElement = fixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeNull();
    }));

    it('should apply correct color from WBS tree', fakeAsync(() => {
      fixture.detectChanges();
      tick(100);

      const mepChipElement = fixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement.getAttribute('ng-reflect-color')).toBe(mockWbsTree.color);
      expect(mepChipElement.getAttribute('ng-reflect-border-color')).toBe(mockWbsTree.color);
    }));

    it('should not be clearable', fakeAsync(() => {
      fixture.detectChanges();
      tick(100);

      const mepChipElement = fixture.nativeElement.querySelector('mep-chip');
      expect(mepChipElement).toBeTruthy();
      expect(mepChipElement.getAttribute('ng-reflect-show-clear-button')).toBe('false');
    }));
  });
});
