import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;
  const wbsLis: WbsNode[] = [
    { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
    { id: '2', name: 'WBS 2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNode,
    { id: '3', name: 'WBS 3', treeId: '3', nodeName: 'Node 3', forestId: 'Forest 3' } as WbsNode,
    { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
    { id: '5', treeId: '1', nodeName: '  a                   b                   c  ', forestId: '1' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WbsTagSelectComponent],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(inputs: { wbsInputTags?: WbsNode[] } = {}) {
    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;
    if ('wbsInputTags' in inputs) {
      fixture.componentRef.setInput('wbsInputTags', inputs.wbsInputTags);
    }
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should not break when no wbsList is provided, [] is  default', () => {
      createComponent();

      expect(component.wbsTags).toEqual([]);
    });

    it('should trim nodeName properties in ngOnInit on initial loading', () => {
      createComponent({ wbsInputTags: wbsLis });

      expect(component.wbsTags).toEqual([
        { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
        { id: '2', name: 'WBS 2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNode,
        { id: '3', name: 'WBS 3', treeId: '3', nodeName: 'Node 3', forestId: 'Forest 3' } as WbsNode,
        { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
        { id: '5', nodeName: 'a                   b                   c', treeId: '1', forestId: '1' },
      ]);
    });
  });

  describe('handleSearch', () => {
    it('should set searchText and call filterItems function', () => {
      createComponent({ wbsInputTags: wbsLis });
      component.searchText = '';
      const searchSpy = jest.spyOn(component, 'filterItems');
      const expected = 'node 1';

      component.handleSearch(expected);

      expect(component.searchText).toEqual(expected);
      expect(searchSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('clearSearch', () => {
    it('clearSearch should clear searchText and call filterItems function', () => {
      createComponent();
      component.searchText = 'previous searched text';
      const searchSpy = jest.spyOn(component, 'filterItems');

      component.clearSearch();

      expect(component.searchText).toEqual('');
      expect(searchSpy).toHaveBeenCalledWith('');
    });
  });

  describe('onCloseNgSelect', () => {
    it('onCloseNgSelect should call clearSearch function', () => {
      createComponent();
      component.searchText = 'previous searched text';
      const spy = jest.spyOn(component, 'clearSearch');

      component.onCloseNgSelect();

      expect(component.searchText).toEqual('');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onTagChange', () => {
    it('should set the selectedWbsTag with the selected value', () => {
      const wbsNode = { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode;

      createComponent({ wbsInputTags: wbsLis });
      component.selectedWbsTag = null;
      component.wbsTags = [];
      fixture.detectChanges();

      component.onTagChange(wbsNode);

      expect(component.selectedWbsTag).toEqual(wbsNode);
    });

    it('should not select wbsTag when event is not a wbsNode object', () => {
      const notWbsNode = { id: '1', treeWbsId: '1', nodeName2: 'Node 1', forestId: 'Forest 1' };

      createComponent({ wbsInputTags: wbsLis });
      const firstSelectedWbs = {
        id: '1',
        name: 'WBS 1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
      } as WbsNode;
      component.selectedWbsTag = firstSelectedWbs;

      component.onTagChange(notWbsNode as any);

      expect(component.selectedWbsTag).toEqual(firstSelectedWbs);
    });
  });

  describe('filterItems()', () => {
    it('should handle search and show filtered list', () => {
      createComponent({ wbsInputTags: wbsLis });
      const expected = 'node 1';
      component.handleSearch(expected);

      expect(component.wbsTags).toEqual([
        { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
        { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
      ]);
    });

    it('should show all items if searchText is empty', () => {
      createComponent();
      const expected = 'node1';
      component.handleSearch(expected);

      expect(component.wbsTags).toEqual([]);
    });

    it('should show no items in the list when no matches found', () => {
      createComponent({ wbsInputTags: wbsLis });
      const expected = 'node1';
      component.handleSearch(expected);

      expect(component.wbsTags).toEqual([]);
    });

    it('should show no items if wbs list is empty', () => {
      createComponent();
      const expected = 'node1';
      component.handleSearch(expected);

      expect(component.wbsTags).toEqual([]);
    });
  });
});
