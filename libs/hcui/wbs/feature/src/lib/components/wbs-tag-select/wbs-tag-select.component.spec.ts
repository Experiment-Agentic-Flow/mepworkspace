import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { SimpleChange } from '@angular/core';
import { NullLogger } from '@microsoft/signalr';

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;
  const wbsList: WbsNode[] = [
    { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
    { id: '2', name: 'WBS 2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNode,
    { id: '3', name: 'WBS 3', treeId: '3', nodeName: 'Node 3', forestId: 'Forest 3' } as WbsNode,
    { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
    { id: '5', treeId: '1', nodeName: '  a                   b                   c  ', forestId: '1' },
  ];
  const wbsTrimmedSpacesList: WbsNode[] = [
    { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
    { id: '2', name: 'WBS 2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNode,
    { id: '3', name: 'WBS 3', treeId: '3', nodeName: 'Node 3', forestId: 'Forest 3' } as WbsNode,
    { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
    { id: '5', treeId: '1', nodeName: 'a                   b                   c', forestId: '1' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WbsTagSelectComponent],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(inputs: { wbsTags?: WbsNode[] } = {}) {
    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;
    if ('wbsTags' in inputs) {
      fixture.componentRef.setInput('wbsTags', inputs.wbsTags);
    }
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should not break when no wbsList is provided-empty list is  default', () => {
    createComponent();

    expect(component.filteredWbsTags()).toEqual([]);
  });

  it('should trim nodeName properties for input signal', () => {
    createComponent({ wbsTags: wbsList });

    expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
  });

  describe('onSearchTextChanged', () => {
    it('should set searchText and update filteredWbsTags', () => {
      createComponent({ wbsTags: wbsList });
      const expected = 'node 1';

      component.onSearchTextChanged(expected);

      expect(component.searchText()).toEqual(expected);
      expect(component.filteredWbsTags()).toEqual([
        { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode,
        { id: '4', name: 'WBS 1', treeId: '4', nodeName: 'Node 11', forestId: 'Forest 1' } as WbsNode,
      ]);
    });
  });

  describe('onClearSearch', () => {
    it('clearSearch should set searchText to empty and filteredWbsTags must be set to initial list', () => {
      createComponent({ wbsTags: wbsList });
      component.onSearchTextChanged('previous searched text');

      component.onClearSearch();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('onCloseNgSelect', () => {
    it('onCloseNgSelect should clear searchText and filteredWbsTags must be set to initial list', () => {
      createComponent({ wbsTags: wbsList });
      component.onSearchTextChanged('previous searched text');

      component.onCloseNgSelect();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('onTagChange', () => {
    it('should set the selectedTag with the selected value', () => {
      const wbsNode = { id: '1', name: 'WBS 1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNode;

      createComponent({ wbsTags: wbsList });
      component.selectedTag = null;

      component.onTagChanged(wbsNode);

      expect(component.selectedTag).toEqual(wbsNode);
    });

    [null, undefined, { id: '1', treeWbsId: '1', nodeName2: 'Node 1', forestId: 'Forest 1' }].forEach((notWbsNode) => {
      it(`should not select wbsTag when event is not a wbsNode object: ${notWbsNode}`, () => {
        createComponent({ wbsTags: wbsList });
        const firstSelectedWbs = {
          id: '1',
          name: 'WBS 1',
          treeId: '1',
          nodeName: 'Node 1',
          forestId: 'Forest 1',
        } as WbsNode;
        component.selectedTag = firstSelectedWbs;

        component.onTagChanged(notWbsNode as any);

        expect(component.selectedTag).toEqual(firstSelectedWbs);
      });
    });
  });

  describe('filteredWbsTags()', () => {
    it('should trim nodeName properties', () => {
      createComponent({ wbsTags: wbsList });

      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });

    it('should show all items if searchText is empty', () => {
      createComponent({ wbsTags: wbsList });
      const expected = '';
      component.onSearchTextChanged(expected);

      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });

    it('should show no items in the list when no matches found', () => {
      createComponent({ wbsTags: wbsList });
      const expected = 'node12';
      component.onSearchTextChanged(expected);

      expect(component.filteredWbsTags()).toEqual([]);
    });

    it('should show no items if wbs list is empty', () => {
      createComponent();
      const expected = 'node1';
      component.onSearchTextChanged(expected);

      expect(component.filteredWbsTags()).toEqual([]);
    });
  });

  describe('ngOnChanges', () => {
    it('should set selected tag only when input selectedTagName is defined', () => {
      createComponent();
      const selectedTagName = 'name';
      fixture.componentRef.setInput('selectedTagName', selectedTagName);
      fixture.detectChanges();

      component.ngOnChanges({ selectedTagName: new SimpleChange(null, selectedTagName, true) });

      expect(component.selectedTag).toBeDefined();
      expect(component.selectedTag.nodeName).toEqual(selectedTagName);
    });

    it('should not set selected tag when input selectedTagName is not defined', () => {
      createComponent();

      component.ngOnChanges({});

      expect(component.selectedTag).toBeUndefined();
    });

    it('should set the selected wbs tag with one from the wbs tags list if the list contains the corresponding wbs tag name', () => {
      createComponent({ wbsTags: wbsList });
      const selectedTagName = 'Node 1';
      fixture.componentRef.setInput('selectedTagName', selectedTagName);
      fixture.detectChanges();

      component.ngOnChanges({ selectedTagName: new SimpleChange(null, selectedTagName, true) });

      expect(component.selectedTag).toEqual(wbsTrimmedSpacesList[0]);
    });

    it('should set the selected wbs tag with the selected wbs tag name input if the tag is not found in the wbs tag list', () => {
      createComponent({ wbsTags: wbsList });
      const selectedTagName = 'Node 101';
      fixture.componentRef.setInput('selectedTagName', selectedTagName);
      fixture.detectChanges();

      component.ngOnChanges({ selectedTagName: new SimpleChange(null, selectedTagName, true) });

      expect(component.selectedTag.nodeName).toEqual(selectedTagName);
    });
  });
});
