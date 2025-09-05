import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';
import { WbsAuditTrailExtendedCellTemplateComponent } from './wbs-audit-trail-extended-cell-template.component';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';
validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-wbs-audit-trail-extended-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    >
    </mep-wbs-audit-trail-extended-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('WbsAuditTrailExtendedCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WbsAuditTrailExtendedCellTemplateComponent, WrapperComponent, MockComponent(ChipComponent)],
      providers: [provideNgReflectAttributes()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('getNodeName should return the node name using cell data', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const wbs3Tag = 'wbs3';
    const selectedItemData = {
      workBreakdown3: wbs3Tag,
      workBreakdown2: 'system',
      id: '100',
    };

    component.dataSource = [selectedItemData];
    component.columns = [
      {
        dataField: 'workBreakdown3',
        cellTemplate: 'wbsAuditTrailExtendedCellTemplate',
      },
    ];
    const cellLookupData = { color: '#FFBE00' };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'customer_ForestId',
    };

    fixture.detectChanges();
    tick(100);

    const chipElement = fixture.debugElement.nativeElement.querySelector('mep-chip') as HTMLDivElement;
    expect(chipElement.getAttribute('title')).toEqual('wbs3');
  }));

  it('getColor should return the tree color from loadWbsLookUpData', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    const wbs3Tag = 'wbs3';
    const selectedItemData = {
      workBreakdown3: wbs3Tag,
      workBreakdown2: 'system',
      id: '100',
    };

    component.dataSource = [selectedItemData];
    component.columns = [
      {
        dataField: 'workBreakdown3',
        cellTemplate: 'wbsAuditTrailExtendedCellTemplate',
      },
    ];
    const cellLookupData = { color: '#FFBE00' };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'customer_ForestId',
    };

    fixture.detectChanges();
    tick(100);

    const chipElement = fixture.debugElement.nativeElement.querySelector('mep-chip') as HTMLDivElement;
    expect(chipElement.getAttribute('ng-reflect-color')).toEqual('#FFBE00');
  }));

  it('should not display the chip when isHidden is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const wbs3Tag = 'wbs3';
    const selectedItemData = {
      workBreakdown3: wbs3Tag,
      workBreakdown2: 'system',
      id: '100',
    };

    component.dataSource = [selectedItemData];
    component.columns = [
      {
        dataField: 'workBreakdown3',
        cellTemplate: 'wbsAuditTrailExtendedCellTemplate',
      },
    ];
    const cellLookupData = { isHidden: true };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'customer_ForestId',
    };

    fixture.detectChanges();
    tick(100);

    const chipElement = fixture.debugElement.nativeElement.querySelector('mep-chip') as HTMLDivElement;
    expect(chipElement).toBeNull();
  }));
});
