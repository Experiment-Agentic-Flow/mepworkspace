import { TestBed, waitForAsync } from '@angular/core/testing';
import { WorkBreakdownEditCellTemplateComponent } from './work-breakdown-edit-cell-template.component';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockDirective } from 'ng-mocks';
import { DxTemplateDirective } from 'devextreme-angular';

describe('WorkBreakdownEditCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [WorkBreakdownEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
      }).compileComponents();
    })
  );

  it('ngOnDestroy() should set alive to false', () => {
    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    component.isAlive = true;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.isAlive).toEqual(false);
  });

  it('setSelectedItem() should return the selected node', () => {
    const nodes: WbsNode[] = [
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

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    component.wbsNodes = nodes;
    fixture.detectChanges();

    const result = component.setSelectedItem('Level 1');

    expect(result).toEqual(nodes[1]);
  });

  it('setSelectedItem() should show the node as a chip even if it was deleted', () => {
    const nodes: WbsNode[] = [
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
    const deletedNode: WbsNode[] = [
      {
        id: 'id',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 3',
        deleted: true,
      },
    ];

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    component.wbsNodes = nodes;
    component.deletedWbsNodes = deletedNode;
    fixture.detectChanges();

    const result = component.setSelectedItem('Area 3');

    expect(result).toEqual(deletedNode[0]);
  });

  it('onItemChanged() should call setValue() method when a node is changed', () => {
    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const node: WbsNode = <any>{
      id: 'nodeId',
      forestId: 'testForestId',
      treeId: 'testTreeId',
      nodeName: 'Area 2',
    };

    const cellInfo: any = {
      column: {
        dataField: 'workBreakdown1',
      },
      setValue: () => {},
    };
    const setValueSpy = spyOn(cellInfo, 'setValue');

    component.onItemChanged(node, cellInfo);

    const nodeMetadata = <any>{
      isUpdated: true,
      nodeId: node.id,
      value: node.nodeName,
      forestId: node.forestId,
      treeId: node.treeId,
      key: cellInfo.column.dataField,
    };

    expect(setValueSpy).toHaveBeenCalledWith(nodeMetadata);
  });

  it('onItemChanged() should call setValue() method when a node is removed', () => {
    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const node = undefined;
    const cellInfo: any = {
      column: {
        dataField: 'workBreakdown1',
      },
      setValue: () => {},
    };
    const setSpy = spyOn(cellInfo, 'setValue');

    component.onItemChanged(node, cellInfo);

    const nodeMetadata = <any>{
      isUpdated: true,
      key: cellInfo.column.dataField,
    };

    expect(setSpy).toHaveBeenCalledWith(nodeMetadata);
  });

  it('loadWbsNodes() should return a list populated with wbsNodes', () => {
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

    const deletedWbsNodes: WbsNode[] = [
      {
        id: 'id',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 3',
        deleted: true,
      },
      {
        id: 'deletedNode',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'Area 4',
        deleted: true,
      },
    ];

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    const cellInfo: any = { value: 'MyNode' };

    const spyProp = spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue({
      wbsNodes,
      deletedWbsNodes,
    });

    const result = component.loadWbsNodes(cellInfo);
    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
    expect(result).toEqual(wbsNodes);
    expect(component.deletedWbsNodes).toEqual(deletedWbsNodes);
  });
});
