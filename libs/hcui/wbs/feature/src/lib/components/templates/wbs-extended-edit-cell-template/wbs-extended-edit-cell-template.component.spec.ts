import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { WbsExtendedEditCellTemplateComponent } from './wbs-extended-edit-cell-template.component';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

describe('WbsExtendedEditCellTemplateComponentComponent', () => {
  let component: WbsExtendedEditCellTemplateComponent;
  let fixture: ComponentFixture<WbsExtendedEditCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsExtendedEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnDestroy: should set isAlive to false ', () => {
    component.ngOnDestroy();

    expect(component.isAlive).toEqual(false);
  });

  it('loadItems() should return a list populated with wbsNodes', () => {
    const wbsNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 2',
      },
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Level 1',
      },
    ];

    const fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
    const component = fixture.componentInstance;
    const cellInfo: any = { value: 'Level 1' };
    const expectedSelectedTag = wbsNodes.find((node) => node.nodeName === cellInfo.value);

    fixture.detectChanges();
    const cellLookupData = { wbsNodes: wbsNodes };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'testForestId',
    };

    const result = component.loadItems(cellInfo);
    expect(result).toEqual(wbsNodes);
    expect(component.selectedTags).toEqual([expectedSelectedTag]);
    expect(component.categoryActiveNodes).toEqual(wbsNodes);
  });

  it('loadItems() should return CategoryActiveNodes if wbsNodes and previousCategoryActiveNodes are same', () => {
    const wbsNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Level 1',
      },
    ];

    const fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
    const component = fixture.componentInstance;
    const cellInfo: any = { value: 'Level 1' };
    component.categoryActiveNodes = wbsNodes;

    fixture.detectChanges();
    const cellLookupData = { wbsNodes: wbsNodes };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'testForestId',
    };
    component.previousCategoryActiveNodes = wbsNodes;

    const result = component.loadItems(cellInfo);
    expect(result).toEqual(component.previousCategoryActiveNodes);
  });

  it('loadItems() should not set selected tags if cellInfo.value is null', () => {
    const wbsNodes: WbsNode[] = [
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 2',
      },
      <any>{
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Level 1',
      },
    ];

    const fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
    const component = fixture.componentInstance;
    const cellInfo: any = { value: null };

    fixture.detectChanges();

    const cellLookupData = { wbsNodes: wbsNodes };
    fixture.componentInstance.extensionMethods = <WBSGridExtensionMethods>{
      loadWbsLookUpData: () => cellLookupData,
      customerForestId: 'testForestId',
    };

    const result = component.loadItems(cellInfo);

    expect(result).toEqual(wbsNodes);
    expect(component.selectedTags).toEqual([]);
    expect(component.categoryActiveNodes).toEqual(wbsNodes);
  });

  [
    {
      event: {},
      nodeMetadata: {
        isUpdated: true,
        key: 'workBreakdown2',
      },
    },
    {
      event: {
        value: ['nodeId1'],
      },
      nodeMetadata: {
        isUpdated: true,
        nodeId: 'nodeId1',
        value: 'Area 2',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        key: 'workBreakdown2',
      },
    },
  ].forEach((testData) => {
    it('onItemSelected() should call setValue() method when a node is selected', () => {
      const fixture = TestBed.createComponent(WbsExtendedEditCellTemplateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.categoryActiveNodes = [
        {
          id: 'nodeId1',
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'Area 2',
        },
      ];

      const cellInfo: any = {
        column: {
          dataField: 'workBreakdown2',
        },
        setValue: () => {},
      };
      const setValueSpy = spyOn(cellInfo, 'setValue');

      component.onItemSelected(testData.event, cellInfo);

      expect(setValueSpy).toHaveBeenCalledWith(testData.nodeMetadata);
    });
  });
});
