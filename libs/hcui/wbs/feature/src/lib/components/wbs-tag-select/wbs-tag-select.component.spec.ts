import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { CreateWbsTagComponent } from '../create-wbs-tag/create-wbs-tag.component';
import { WbsTagSelectComponent } from './wbs-tag-select.component';
import { provideNgReflectAttributes } from '@angular/core';

validateDevExtremeLicense();

describe('WbsTagSelectComponent', () => {
  let component: WbsTagSelectComponent;
  let fixture: ComponentFixture<WbsTagSelectComponent>;
  let wbsFacade: WbsFacade;

  const allWbsList: WbsNode[] = [
    { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
    { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
    { id: '5', treeId: '1', nodeName: '  a                   b                   c  ', forestId: '1' },
    { id: '6', treeId: '2', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '7', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '8', treeId: '2', nodeName: 'Node 3', forestId: 'Forest 3' },
    { id: '9', treeId: '2', nodeName: 'Node 11', forestId: 'Forest 1' },
    { id: '10', treeId: '3', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '11', treeId: '3', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '12', treeId: '3', nodeName: 'Node 3', forestId: 'Forest 3' },
  ] as WbsNode[];

  const wbsTrimmedSpacesList: WbsNode[] = [
    { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
    { id: '2', treeId: '1', nodeName: 'Node 2', forestId: 'Forest 2' },
    { id: '3', treeId: '1', nodeName: 'Node 3', forestId: 'Forest 3' },
    { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
    { id: '5', treeId: '1', nodeName: 'a                   b                   c', forestId: '1' },
  ] as WbsNode[];

  beforeEach(() => {
    wbsFacade = MockService(WbsFacade);
    spyOnAllFunctions(wbsFacade);
    wbsFacade.selectedTags = signal([]);
    wbsFacade.wbsNodes = signal([]);
    wbsFacade.categoryWbsTagId = signal('');
    wbsFacade.createNodeSuccess$ = new BehaviorSubject(null);
    wbsFacade.lastCreatedNode$ = of({} as WbsNode);

    TestBed.configureTestingModule({
      imports: [
        WbsTagSelectComponent,
        CreateWbsTagComponent,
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
        { provide: WbsFacade, useValue: wbsFacade },
        provideNgReflectAttributes(),
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(WbsTagSelectComponent, {
        remove: { imports: [CreateWbsTagComponent] },
        add: { imports: [MockComponent(CreateWbsTagComponent)] },
      })
      .compileComponents();
  });

  function createComponent(
    inputs: { wbsTree?: Partial<WorkBreakdownTree>; useSuggestedTags?: boolean; isSimpleMode?: boolean } = {}
  ) {
    fixture = TestBed.createComponent(WbsTagSelectComponent);
    component = fixture.componentInstance;

    Object.keys(inputs).forEach((key) => {
      fixture.componentRef.setInput(key, inputs[key]);
    });

    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onSearchTextChanged', () => {
    it('should set searchText and update filteredWbsTags', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1' } });
      const searchText = 'node 1';

      component.onSearchTextChanged(searchText);

      expect(component.searchText()).toEqual(searchText);
      expect(component.filteredWbsTags()).toEqual([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' },
        { id: '4', treeId: '1', nodeName: 'Node 11', forestId: 'Forest 1' },
      ] as WbsNode[]);
    });

    it('should show all items if searchText is empty', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1' } });
      const searchText = '';
      component.onSearchTextChanged(searchText);

      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });

    it('should show no items in the list when no matches found', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1' } });
      const searchText = 'node12';
      component.onSearchTextChanged(searchText);

      expect(component.filteredWbsTags()).toEqual([]);
    });

    it('should show no items if wbs list is empty', () => {
      createComponent();
      const expected = 'node1';
      component.onSearchTextChanged(expected);

      expect(component.filteredWbsTags()).toEqual([]);
    });
  });

  describe('filteredWbsTags()', () => {
    it('should not break when no wbsList is provided-empty list is default', () => {
      wbsFacade.wbsNodes = signal([]);
      createComponent();

      expect(component.filteredWbsTags()).toEqual([]);
    });
  });

  describe('onClearSearch', () => {
    it('clearSearch should set searchText to empty and filteredWbsTags must be set to initial list', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1' } });
      component.onSearchTextChanged('previous searched text');

      component.onClearSearch();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('onClose', () => {
    it('should clear searchText and filteredWbsTags must be set to initial list', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1' } });
      component.onSearchTextChanged('previous searched text');

      component.onClose();

      expect(component.searchText()).toEqual('');
      expect(component.filteredWbsTags()).toEqual(wbsTrimmedSpacesList);
    });
  });

  describe('selectedTag()', () => {
    it('should provide the selected tag based on the input wbs tree id', () => {
      wbsFacade.selectedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);

      createComponent({ wbsTree: { id: '1' } });

      expect(component.selectedTag()).toEqual({
        id: '1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
      } as WbsNodeExtended);
    });

    it('should apply italic-text when selectedTag id is MULTIPLE_VALUES', () => {
      wbsFacade.selectedTags = signal([
        { id: 'Multiple Values', treeId: '1', nodeName: 'Multiple Values', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);
      createComponent({ wbsTree: { id: '1' } });

      component.ngSelect.open();
      fixture.detectChanges();

      const tagElement = fixture.debugElement.query(By.css('[id="tagName"]'));
      expect(tagElement).toBeTruthy();
      expect(tagElement.classes['italic-text']).toBeTruthy();
    });

    it('should not apply italic-text when selectedTag id is not MULTIPLE_VALUES', () => {
      wbsFacade.selectedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);
      createComponent({ wbsTree: { id: '1' } });

      component.ngSelect.open();
      fixture.detectChanges();

      const tagElement = fixture.debugElement.query(By.css('#tagName'));
      expect(tagElement).toBeTruthy();
      expect(tagElement.classes['italic-text']).toBeFalsy();
    });

    it('should use suggestedTags if useSuggestedTags is true', () => {
      wbsFacade.suggestedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);

      createComponent({ wbsTree: { id: '1' }, useSuggestedTags: true });

      expect(component.selectedTag()).toEqual({
        id: '1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
      } as WbsNodeExtended);
    });
  });

  describe('isClearIconVisible', () => {
    [
      {
        selectedWbsTag: [
          { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
          { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
        ],
        expectedResult: true,
      },
      {
        selectedWbsTag: [
          { id: '1', treeId: '1', forestId: 'Forest 1' } as WbsNodeExtended,
          { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
        ],
        expectedResult: false,
      },
    ].forEach((data) => {
      it('should return true if selectedTag nodeName is not empty', () => {
        wbsFacade.selectedTags = signal(data.selectedWbsTag);

        createComponent({ wbsTree: { id: '1' } });

        const clearableAttribute = JSON.parse(
          fixture.debugElement.query(By.css('ng-select')).nativeElement.getAttribute('ng-reflect-clearable')
        );

        expect(component.isClearIconVisible()).toEqual(data.expectedResult);
        expect(clearableAttribute).toEqual(data.expectedResult);
      });
    });
  });

  describe('onTagChanged', () => {
    it('should add selected tag with the tree name of initial selection and emit selectedTags', () => {
      const initialSelection = {
        id: '4',
        treeId: '1',
        nodeName: 'Node 11',
        forestId: 'Forest 1',
        treeName: 'Tree 1',
      } as WbsNodeExtended;
      const selectedTags = [
        initialSelection,
        {
          id: '44',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 2',
        },
      ] as WbsNodeExtended[];

      wbsFacade.wbsNodes = signal(allWbsList);
      wbsFacade.selectedTags = signal(selectedTags);
      wbsFacade.createNodeSuccess$ = new Subject<void>();

      wbsFacade.lastCreatedNode$ = of(initialSelection as WbsNode);
      createComponent({ wbsTree: { id: '1', name: 'Tree 1' } });
      const onWbsTagSelectionChangedSpy = jest.spyOn(component.onWbsTagSelectionChanged, 'emit');

      component.onTagChanged(wbsTrimmedSpacesList[0]);

      const expectedSelectedTags = [
        {
          id: '1',
          treeId: '1',
          nodeName: 'Node 1',
          forestId: 'Forest 1',
          treeName: 'Tree 1',
        },
        {
          id: '44',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 2',
        },
      ] as WbsNodeExtended[];
      const expectedTagSelectionChanged = {
        id: '1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
        treeName: 'Tree 1',
      } as WbsNodeExtended;

      expect(wbsFacade.setSelectedTags).toHaveBeenCalledWith(expectedSelectedTags);
      expect(onWbsTagSelectionChangedSpy).toHaveBeenCalledWith(expectedTagSelectionChanged);
    });

    [null, undefined].forEach((selectedTag) => {
      it('should add an empty tag with the tree information from initial selection if selected tag was cleared and emit selectedTags', () => {
        const initialSelection = {
          id: '4',
          treeId: '1',
          nodeName: 'Node 11',
          forestId: 'Forest 1',
          treeName: 'Tree 1',
        } as WbsNodeExtended;

        const selectedTags = [
          initialSelection,
          {
            id: '44',
            treeId: '2',
            nodeName: 'Node 44',
            forestId: 'Forest 1',
            treeName: 'Tree 2',
          },
        ] as WbsNodeExtended[];

        wbsFacade.wbsNodes = signal(allWbsList);
        wbsFacade.selectedTags = signal(selectedTags);
        createComponent({ wbsTree: { id: '1', name: 'Tree 1' } });

        component.onTagChanged(selectedTag);

        const expectedSetselectedTags = [
          {
            treeId: '1',
            treeName: 'Tree 1',
            id: null,
            nodeName: null,
          },
          {
            id: '44',
            treeId: '2',
            nodeName: 'Node 44',
            forestId: 'Forest 1',
            treeName: 'Tree 2',
          },
        ] as WbsNodeExtended[];

        expect(wbsFacade.setSelectedTags).toHaveBeenCalledWith(expectedSetselectedTags);
      });
    });

    it('use suggested tags if useSuggestedTags is true', () => {
      const suggestedTags = [
        {
          id: '4',
          treeId: '1',
          nodeName: 'Node 11',
          forestId: 'Forest 1',
          treeName: 'Tree 1',
        },
        {
          id: '44',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 2',
        },
      ] as WbsNodeExtended[];

      wbsFacade.suggestedTags = signal(suggestedTags);
      const setSuggestedTagsSpy = jest.spyOn(wbsFacade, 'setSuggestedTags');
      const suggestedTagsSpy = jest.spyOn(wbsFacade, 'suggestedTags');

      createComponent({ wbsTree: { id: '1', name: 'Tree 1' }, useSuggestedTags: true });

      component.onTagChanged(wbsTrimmedSpacesList[0]);

      const expectedSelectedTags = [
        {
          id: '1',
          treeId: '1',
          nodeName: 'Node 1',
          forestId: 'Forest 1',
          treeName: 'Tree 1',
        },
        {
          id: '44',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 2',
        },
      ] as WbsNodeExtended[];

      expect(setSuggestedTagsSpy).toHaveBeenCalledWith(expectedSelectedTags);
      expect(suggestedTagsSpy).toHaveBeenCalled();
    });

    it('should set selectedTags to the new selection if isSimpleMode is true', () => {
      createComponent({ wbsTree: { id: '1', name: 'Tree 1' }, isSimpleMode: true });

      const onWbsTagSelectionChangedSpy = jest.spyOn(component.onWbsTagSelectionChanged, 'emit');

      component.onTagChanged(wbsTrimmedSpacesList[0]);

      const expectedSelectedTag = {
        id: '1',
        treeId: '1',
        nodeName: 'Node 1',
        forestId: 'Forest 1',
        treeName: 'Tree 1',
      } as WbsNodeExtended;

      expect(wbsFacade.setSelectedTags).toHaveBeenCalledWith([expectedSelectedTag]);
      expect(onWbsTagSelectionChangedSpy).toHaveBeenCalledWith(expectedSelectedTag);
    });
  });

  describe('onCreateNewTagClick', () => {
    it('should set isCreateWbsPopupVisible on true activate it when create new tag is clicked', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      const initialSelection = {
        id: '1',
        treeId: '1',
        nodeName: 'Node 11',
        forestId: 'Forest 1',
        treeName: 'Work Breakdown',
      } as WbsNodeExtended;

      const selectedTags = [
        initialSelection,
        {
          id: '2',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 2',
        },
      ] as WbsNodeExtended[];

      wbsFacade.selectedTags = signal(selectedTags);

      createComponent({ wbsTree: { id: '1' } });
      component.isCreateWbsPopupVisible.set(true);
      fixture.detectChanges();

      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(component.isCreateWbsPopupVisible, 'set');
      const categoryWbsTagIdSpy = jest.spyOn(wbsFacade.categoryWbsTagId, 'set');

      component.onCreateNewTagClick();

      const createWbsPopupComponent = fixture.debugElement
        .query(By.directive(CreateWbsTagComponent))
        .injector.get(CreateWbsTagComponent);

      expect(createWbsPopupComponent).toBeTruthy();
      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(true);
      expect(categoryWbsTagIdSpy).toHaveBeenCalledWith('1');
    });

    it('should close the dropdown when create new tag is clicked', () => {
      const initialSelection = {
        id: '1',
        treeId: '1',
        nodeName: 'Node 11',
        forestId: 'Forest 1',
        treeName: 'Tree 1',
      } as WbsNodeExtended;

      const selectedTags = [
        initialSelection,
        {
          id: '44',
          treeId: '2',
          nodeName: 'Node 44',
          forestId: 'Forest 1',
          treeName: 'Tree 4',
        },
      ] as WbsNodeExtended[];

      wbsFacade.wbsNodes = signal(allWbsList);
      wbsFacade.selectedTags = signal(selectedTags);
      jest.spyOn(component.ngSelect, 'close');

      fixture.detectChanges();
      component.onCreateNewTagClick();

      expect(component.ngSelect.close).toHaveBeenCalledTimes(1);
    });
  });

  describe('closeCreateNewTagPopUp', () => {
    it('should set isCreateWbsPopupVisible on false and canDestroyCreateWbsPopup on true when closeCreateNewTagPopUp is called', () => {
      // Arrange
      createComponent();
      component.isCreateWbsPopupVisible.set(true);
      fixture.detectChanges();

      const isCreateWbsTagPopupVisibleSpy = jest.spyOn(component.isCreateWbsPopupVisible, 'set');

      const createWbsPopupComponent = fixture.debugElement
        .query(By.directive(CreateWbsTagComponent))
        .injector.get(CreateWbsTagComponent);

      // Act
      createWbsPopupComponent.canDestroyPopup.emit();

      // Assert
      expect(isCreateWbsTagPopupVisibleSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('lastCreatedNode$', () => {
    it('should call onTagChanged with the correct node when lastCreatedNode$ emits a value and lastCreatedNode.treeId is the same with wbsTreeId input ', () => {
      const expectedWbsNode: WbsNode = {
        id: 'mock-guid',
        forestId: 'forestId',
        treeId: '1',
        deleted: false,
        nodeName: 'newNode',
      };
      wbsFacade.lastCreatedNode$ = of(expectedWbsNode);
      wbsFacade.selectedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);
      fixture = TestBed.createComponent(WbsTagSelectComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('wbsTree', { id: '1' });
      jest.spyOn(component, 'onTagChanged');

      (wbsFacade.createNodeSuccess$ as Subject<void>).next(null);

      fixture.detectChanges();

      expect(component.onTagChanged).toHaveBeenCalledWith(expectedWbsNode);
    });

    it('should not call onTagChanged when lastCreatedNode$ emits null', () => {
      wbsFacade.createNodeSuccess$ = new BehaviorSubject(null);
      wbsFacade.lastCreatedNode$ = of(null);
      wbsFacade.selectedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);
      fixture = TestBed.createComponent(WbsTagSelectComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'onTagChanged');

      fixture.detectChanges();
      expect(component.onTagChanged).not.toHaveBeenCalled();
    });

    it('should not call onTagChanged when lastCreatedNode$ emits a value and lastCreatedNode.treeId is not the same value of wbsTreeId input', () => {
      const expectedWbsNode: WbsNode = {
        id: 'mock-guid',
        forestId: 'forestId',
        treeId: '2',
        deleted: false,
        nodeName: 'newNode',
      };

      wbsFacade.createNodeSuccess$ = new BehaviorSubject(null);
      wbsFacade.lastCreatedNode$ = of(expectedWbsNode);
      wbsFacade.selectedTags = signal([
        { id: '1', treeId: '1', nodeName: 'Node 1', forestId: 'Forest 1' } as WbsNodeExtended,
        { id: '2', treeId: '2', nodeName: 'Node 2', forestId: 'Forest 2' } as WbsNodeExtended,
      ]);
      fixture = TestBed.createComponent(WbsTagSelectComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('wbsTree', { id: '1' });
      jest.spyOn(component, 'onTagChanged');
      fixture.detectChanges();

      expect(component.onTagChanged).not.toHaveBeenCalled();
    });
  });

  describe('onOpenWbsSelect()', () => {
    it('should set focus on the text search input when wbs dropdown is opened', () => {
      wbsFacade.wbsNodes = signal([]);
      createComponent();
      fixture.detectChanges();

      const ngSelect = fixture.debugElement.query(By.css('ng-select')).nativeElement;
      const setFocusSpy = jest.spyOn(component, 'onOpenWbsSelect');

      ngSelect.dispatchEvent(new Event('open'));

      expect(setFocusSpy).toHaveBeenCalled();
    });
  });

  describe('selectedNodeId', () => {
    it('should set the selected tag that matches the selectedNodeId', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1', name: 'Tree 1' } });
      component.selectedNodeId.set('2');
      fixture.detectChanges();

      const selectedTag = component.selectedTag();
      expect(selectedTag.id).toBe('2');
      expect(selectedTag.nodeName).toBe('Node 2');
    });

    it('should not set a selected tag when the selectedNodeId is null', () => {
      wbsFacade.wbsNodes = signal(allWbsList);
      createComponent({ wbsTree: { id: '1', name: 'Tree 1' } });
      component.selectedNodeId.set(null);
      fixture.detectChanges();

      const selectedTag = component.selectedTag();
      expect(selectedTag).toBeUndefined();
    });

    it('should clear selectedNodeId when a tag is cleared', () => {
      // Set selectedNodeId first
      component.selectedNodeId.set('1');
      fixture.detectChanges();

      // Simulate tag clearing
      component.onTagChanged(null);
      fixture.detectChanges();

      expect(component.selectedNodeId()).toBeNull();
    });

    it('should update the selectedNodeId when a tag selection is made and the selectedNodeId was set', () => {
      // Set selectedNodeId first
      component.selectedNodeId.set('1');
      fixture.detectChanges();

      // Simulate tag selection
      component.onTagChanged({ id: '2' } as WbsNode);
      fixture.detectChanges();

      expect(component.selectedNodeId()).toBe('2');
    });

    it('should NOT update the selectedNodeId when a tag selection is made and the selectedNodeId was never set', () => {
      component.selectedNodeId.set(undefined);
      fixture.detectChanges();

      // Simulate tag selection
      component.onTagChanged({ id: '2' } as WbsNode);
      fixture.detectChanges();

      expect(component.selectedNodeId()).not.toBeDefined();
    });
  });

  describe('dropdownCSSVariables', () => {
    it('should return CSS variables when in simple mode with column width defined', () => {
      createComponent({ isSimpleMode: true });
      fixture.componentRef.setInput('columnWidth', 250);
      fixture.detectChanges();

      const cssVars = component.dropdownCSSVariables();

      expect(cssVars).toEqual({
        '--dropdown-width': '250px',
        '--dropdown-min-width': '250px',
        '--dropdown-max-width': '250px',
      });
    });

    it('should return empty object when not in simple mode', () => {
      createComponent({ isSimpleMode: false });
      fixture.componentRef.setInput('columnWidth', 250);
      fixture.detectChanges();

      const cssVars = component.dropdownCSSVariables();

      expect(cssVars).toEqual({});
    });

    [undefined, null].forEach((width) => {
      it(`should return empty object when isSimpleMode and column width is ${width}`, () => {
        createComponent({ isSimpleMode: true });
        fixture.componentRef.setInput('columnWidth', width);
        fixture.detectChanges();

        const cssVars = component.dropdownCSSVariables();

        expect(cssVars).toEqual({});
      });
    });

    [undefined, null].forEach((width) => {
      it(`should return empty object when isSimpleMode=false and column width is ${width}`, () => {
        createComponent({ isSimpleMode: false });
        fixture.componentRef.setInput('columnWidth', width);
        fixture.detectChanges();

        const cssVars = component.dropdownCSSVariables();

        expect(cssVars).toEqual({});
      });
    });

    it('should update CSS variables when columnWidth changes', () => {
      createComponent({ isSimpleMode: true });
      fixture.componentRef.setInput('columnWidth', 200);
      fixture.detectChanges();

      let cssVars = component.dropdownCSSVariables();
      expect(cssVars['--dropdown-width']).toBe('200px');

      // Change column width
      fixture.componentRef.setInput('columnWidth', 350);
      fixture.detectChanges();

      cssVars = component.dropdownCSSVariables();
      expect(cssVars['--dropdown-width']).toBe('350px');
    });
  });
});
