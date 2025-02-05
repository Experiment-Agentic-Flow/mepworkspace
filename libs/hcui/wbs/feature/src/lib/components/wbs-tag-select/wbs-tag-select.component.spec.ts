import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { WbsTagSelectComponent } from './wbs-tag-select.component';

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
  let wbsFacade: WbsFacade;

  beforeEach(() => {
    wbsFacade = {
      isCreateWbsTagPopupVisible: signal(false),
      categoryWbsTagName: signal(''),
    } as WbsFacade;

    TestBed.configureTestingModule({
      imports: [
        WbsTagSelectComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'hcuiWbsFeature' },
        { provide: WbsFacade, useValue: wbsFacade }],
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

  describe('selectedTag', () => {
    it('should return a tag with empty nodeName when selectedTagName is undefined', () => {
      createComponent({ wbsTags: wbsList });
      fixture.componentRef.setInput('selectedTagName', undefined);
      fixture.detectChanges();

      expect(component.selectedTag()).toEqual({ nodeName: '' } as WbsNode);
    });

    it('should return a tag with translated multiple values nodeName when selectedTagName is MULTIPLE_VALUES', () => {
      const multipleValues = 'Multiple Values';
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation(() => 'workBreakdownStructure.multipleValues')
        .mockReturnValue(multipleValues);

      createComponent({ wbsTags: wbsList });
      fixture.componentRef.setInput('selectedTagName', multipleValues);
      fixture.detectChanges();

      expect(component.selectedTag()).toEqual({ nodeName: multipleValues } as WbsNode);
    });

    it('should return the matching tag when selectedTagName matches a tag', () => {
      createComponent({ wbsTags: wbsList });
      const selectedTagName = 'Node 1';
      fixture.componentRef.setInput('selectedTagName', selectedTagName);
      fixture.detectChanges();

      expect(component.selectedTag()).toEqual(wbsTrimmedSpacesList[0]);
    });

    it('should return a node with selectedTagName if no matching tag is found', () => {
      createComponent({ wbsTags: wbsList });
      const selectedTagName = 'Node 101';
      fixture.componentRef.setInput('selectedTagName', selectedTagName);
      fixture.detectChanges();

      expect(component.selectedTag()).toEqual({ nodeName: selectedTagName } as WbsNode);
    });
  });

  describe('onCreateNewTagClick', () => {
    it('should set isCreateWbsTagPopupVisible on true and categoryWbsTagName when create new tag is clicked', () => {
      createComponent({ wbsTags: wbsList });
      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(wbsFacade.isCreateWbsTagPopupVisible, 'set');
      const categoryWbsTagNameSpy = jest.spyOn(wbsFacade.categoryWbsTagName, 'set');
      fixture.componentRef.setInput('categoryWbsTag', 'Work Breakdown');

      component.onCreateNewTagClick();

      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(true);
      expect(categoryWbsTagNameSpy).toHaveBeenCalledWith('Work Breakdown');
    });

    it('should close the dropdown when create new tag is clicked', () => {
      createComponent({ wbsTags: wbsList });
      jest.spyOn(component.ngSelect(), 'close');
      fixture.componentRef.setInput('categoryWbsTag', 'Work Breakdown');
      fixture.detectChanges();
      component.onCreateNewTagClick();

      expect(component.ngSelect().close).toHaveBeenCalledTimes(1);
    });
  });
});
