import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;
  const wbsList: WbsNode[] = [
    { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
    { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
    { id: '5', treeId: '1', nodeName: '  a                   b                   c  ', forestId: '1' },
  ] as WbsNode[];
  const wbsTrimmedSpacesList: WbsNode[] = [
    { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
    { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
    { id: '5', treeId: '1', nodeName: 'a                   b                   c', forestId: '1' },
  ] as WbsNode[];

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent(inputs: { wbsTags?: WbsNode[]; selectedTag?: WbsNodeExtended | null } = {}) {
    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;
    if ('wbsTags' in inputs) {
      fixture.componentRef.setInput('wbsTags', inputs.wbsTags);
    }
    if ('selectedTag' in inputs) {
      fixture.componentRef.setInput('selectedTag', inputs.selectedTag);
    }
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should trim nodeName properties for input signal', () => {
    createComponent({ wbsTags: wbsList });

    expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
  });

  describe('onSearchTextChanged', () => {
    it('should set searchText and update filteredWbsTags', () => {
      createComponent({ wbsTags: wbsList });
      const searchText = 'node 1';

      component.onSearchTextChanged(searchText);

      expect(component.searchText()).toEqual(searchText);
      expect(component.filteredWbsTags()).toEqual([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
        { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
      ] as WbsNode[]);
    });

    it('should show all items if searchText is empty', () => {
      createComponent({ wbsTags: wbsList });
      const searchText = '';
      component.onSearchTextChanged(searchText);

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

  describe('onClearSearch', () => {
    it('clearSearch should set searchText to empty and filteredWbsTags must be set to initial list', () => {
      createComponent({ wbsTags: wbsList });
      component.onSearchTextChanged('previous searched text');

      component.onClearSearch();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('onClose', () => {
    it('should clear searchText and filteredWbsTags must be set to initial list', () => {
      createComponent({ wbsTags: wbsList });
      component.onSearchTextChanged('previous searched text');

      component.onClose();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('filteredWbsTags()', () => {
    it('should trim nodeName properties', () => {
      createComponent({ wbsTags: wbsList });

      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });

    it('should not break when no wbsList is provided-empty list is default', () => {
      createComponent();

      expect(component.filteredWbsTags()).toEqual([]);
    });
  });

  describe('onTagChanged', () => {
    it('should emit selected tag extended with the tree name of initial selection', () => {
      const initialSelection = {
        id: '4',
        treeId: '1',
        nodeName: 'Node 11',
        forestId: 'Forest 1',
        treeName: 'Tree 1',
      } as WbsNodeExtended;
      createComponent({ wbsTags: wbsList, selectedTag: initialSelection });
      jest.spyOn(component.wbsTagSelectionChanged, 'emit');

      component.onTagChanged(wbsList[0]);

      const newSelection = {
        id: '1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
        treeName: initialSelection.treeName,
      } as WbsNodeExtended;

      expect(component.wbsTagSelectionChanged.emit).toHaveBeenCalledWith(newSelection);
    });

    [null, undefined].forEach((selectedTag) => {
      it('should emit an empty tag extended with the tree information from initial selection if selected tag was cleared', () => {
        const initialSelection = {
          id: '4',
          treeId: '1',
          nodeName: 'Node 11',
          forestId: 'Forest 1',
          treeName: 'Tree 1',
        } as WbsNodeExtended;
        createComponent({ wbsTags: wbsList, selectedTag: initialSelection });
        jest.spyOn(component.wbsTagSelectionChanged, 'emit');

        component.onTagChanged(selectedTag);

        const newSelection = {
          treeId: '1',
          treeName: initialSelection.treeName,
        } as WbsNodeExtended;

        expect(component.wbsTagSelectionChanged.emit).toHaveBeenCalledWith(newSelection);
      });
    });
  });
});
