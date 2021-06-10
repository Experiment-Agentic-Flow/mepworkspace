import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { WorkBreakdownEditCellTemplateComponent } from './work-breakdown-edit-cell-template.component';
import { of } from 'rxjs';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';

describe('WorkBreakdownEditCellTemplateComponent', () => {
  const wbsFacadeStub: WbsFacade = <any>{
    customerWbsNodes$: of(),
    deletedWbsNodes$: of(),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [WorkBreakdownEditCellTemplateComponent],
        providers: [{ provide: WbsFacade, useFactory: () => wbsFacadeStub }],
      }).compileComponents();
    })
  );

  it('should set wbsNodes with customerWbsNodes$', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(<WbsNode[]>{});

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes).toEqual(<WbsNode[]>{});
  });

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
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(nodes);

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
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
    const deletedNode: WbsNode = {
      id: 'id',
      forestId: 'testForestId',
      treeId: 'testTreeId',
      nodeName: 'Area 3',
      deleted: true,
    };
    const wbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.customerWbsNodes$ = of(nodes);
    wbsFacade.deletedWbsNodes$ = of([deletedNode]);

    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const result = component.setSelectedItem('Area 3');

    expect(result).toEqual(deletedNode);
  });

  it('onItemChanged() should call setValue() method when a node is changed', () => {
    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const node: WbsNode =
        <any>{
          id: 'nodeId',
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'Area 2',
        };
    const cellInfo: any = { value: undefined, setValue: () => { } };
    const setValueSpy = spyOn(cellInfo, 'setValue');

    component.onItemChanged(node, cellInfo);

    const nodeMetadata = <any>{
        isUpdated: true,
        nodeId: 'nodeId',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        value: 'Area 2',
      };

    expect(setValueSpy).toHaveBeenCalledWith(nodeMetadata);
  });

  it('onItemChanged() should call setValue() method when a node is removed', () => {
    const fixture = TestBed.createComponent(WorkBreakdownEditCellTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const node = undefined;
    const cellInfo: any = { value: undefined, setValue: () => { } };
    const setSpy = spyOn(cellInfo, 'setValue');

    component.onItemChanged(node, cellInfo);

    const nodeMetadata = <any>{
        isUpdated: true
      };

    expect(setSpy).toHaveBeenCalledWith(nodeMetadata);
  });
});
