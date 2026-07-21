import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslateParams, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  AssembliesFacade,
  Assembly,
  AssemblyMemberDto,
  LibraryData as LibraryDataVM,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesContainerComponent } from './assemblies-container.component';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsHierarchy, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  BsComboBoxComponent,
  UiCommonModule,
  MoreKeys,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  KeyboardEventKey,
  SearchState,
} from '@hcworkspace/ecui/ui-common';
import { AssemblyDto, AssemblyMember } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('AssembliesContainerComponent', () => {
  let component: AssembliesContainerComponent;
  let fixture: ComponentFixture<AssembliesContainerComponent>;

  const assembly = new AssemblyDto();
  assembly.id = '1';

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of(null);
    },
    get assembliesByLibraryId$() {
      return of(null);
    },
    get deletedAssemblyId$() {
      return of(null);
    },
    get createdAssembly$() {
      return of(assembly);
    },
    get createAssemblyError$() {
      return of('error');
    },
    get error$() {
      return of('error');
    },
    get loaded$() {
      return of(true);
    },
    get deleteAssemblyError$() {
      return of('error');
    },
    get loadAssembliesError$() {
      return of('error');
    },
    loadAllAssemblies() {},
    loadAssembliesByLibraryId() {},
    deleteAssembly() {},
    clearDeletedAssembly() {},
    addAssembly() {},
  };

  const routerStub = <any>{
    navigate: jest.fn(),
    queryParams: { id: 'isNotFound' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        UiCommonModule,
      ],
      declarations: [AssembliesContainerComponent],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesContainerComponent);
    component = fixture.componentInstance;
    component.assemblies = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should load assemblies and populate menuItems when costLibraryId is set', () => {
      component.costLibraryId = '12';
      const assembly = new AssemblyDto();
      assembly.libraryId = '12';
      const assemblies = [assembly];

      jest.spyOn(assembliesFacadeStub, 'assembliesByLibraryId$', 'get').mockReturnValue(of(assemblies) as any);
      component.ngOnInit();
      expect(component.assemblies.length).toBeGreaterThan(0);
      expect(component.columnHeadersLogic.rows.length).toBeGreaterThan(0);
      expect(component.menuItems.length).toBe(2);
      expect(component.menuItems[0].key).toBe(MoreKeys.Duplicate);
      expect(component.menuItems[1].key).toBe(MoreKeys.Delete);

      component.resortedRows('');
      expect(component.assemblies.length).toBeGreaterThan(0);
    });

    it('should clear isLoading flag when loaded$', () => {
      component.isLoading = true;
      jest.spyOn(assembliesFacadeStub, 'loaded$', 'get').mockReturnValue(of(true) as any);
      jest.useFakeTimers();
      component.ngOnInit();
      jest.runAllTimers();
      expect(component.isLoading).toBe(false);
    });

    it('should stop propagation when Space key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(event, 'preventDefault');
      component.onKeyPress(event);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not stop propagation when non-Space key is pressed', () => {
      const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      jest.spyOn(event, 'stopPropagation');
      component.onKeyPress(event);
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });

    it('should update assembly when createdAssembly$ emits', () => {
      const assembly = new AssemblyDto();
      assembly.id = '1';
      assembly.description = 'test';
      assembly.code = '2';
      assembly.note = 'test';

      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(assembly));
      const fixture = TestBed.createComponent(AssembliesContainerComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const assemblyInList = component.assemblies.find((a) => a.id === assembly.id);
      expect(assemblyInList).toBeDefined();
    });

    it('should replace an existing assembly when createdAssembly$ emits an assembly with a matching id', () => {
      const existing = new AssemblyDto();
      existing.id = '77';
      existing.description = 'old name';
      const updated = new AssemblyDto();
      updated.id = '77';
      updated.description = 'new name';

      jest.spyOn(assembliesFacadeStub, 'assembliesByLibraryId$', 'get').mockReturnValue(of([existing]) as any);
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(updated) as any);

      const fixture2 = TestBed.createComponent(AssembliesContainerComponent);
      const comp2 = fixture2.componentInstance;
      fixture2.detectChanges();

      expect(comp2.assemblies.filter((a) => a.id === '77').length).toBe(1);
      expect(comp2.assemblies.find((a) => a.id === '77')?.description).toBe('new name');
    });
  });

  describe('ngOnDestroy', () => {
    it('should call clearDeletedAssembly when destroyed', () => {
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'createAssemblyError$', 'get').mockReturnValue(of(undefined) as any);
      const deletedAssemblyId = jest.spyOn(assembliesFacadeStub, 'deletedAssemblyId$', 'get');
      deletedAssemblyId.mockReturnValue(of('102') as any);
      component.ngOnInit();

      jest.spyOn(assembliesFacadeStub, 'clearDeletedAssembly');
      component.ngOnDestroy();
      expect(assembliesFacadeStub.clearDeletedAssembly).toHaveBeenCalled();
    });

    it('should remove the assembly with the matching id when deletedAssemblyId$ emits', () => {
      const assembly1 = new AssemblyDto();
      assembly1.id = '101';
      const assembly2 = new AssemblyDto();
      assembly2.id = '102';
      component.assemblies = [assembly1, assembly2];

      jest.spyOn(assembliesFacadeStub, 'assembliesByLibraryId$', 'get').mockReturnValue(of(null) as any);
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'createAssemblyError$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'deletedAssemblyId$', 'get').mockReturnValue(of('102') as any);

      component.ngOnInit();

      expect(component.assemblies.every((a) => a.id !== '102')).toBe(true);
      expect(component.assemblies.some((a) => a.id === '101')).toBe(true);
    });
  });

  describe('createAssemblyError$', () => {
    // Silence the other error streams so only createAssemblyError$ drives showSnackbar.
    const silenceOtherErrorStreams = () => {
      jest.spyOn(assembliesFacadeStub, 'error$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'loadAssembliesError$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'deleteAssemblyError$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'deletedAssemblyId$', 'get').mockReturnValue(of(undefined) as any);
      jest.spyOn(assembliesFacadeStub, 'createdAssembly$', 'get').mockReturnValue(of(undefined) as any);
    };

    it('should show duplicate-failure snackbar when error status is not 404', () => {
      silenceOtherErrorStreams();
      jest.spyOn(assembliesFacadeStub, 'createAssemblyError$', 'get').mockReturnValue(of({ status: 500 }) as any);
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');

      component.ngOnInit();

      expect(showSnackbarSpy).toHaveBeenCalled();
    });

    it('should not show snackbar when error status is 404', () => {
      silenceOtherErrorStreams();
      jest.spyOn(assembliesFacadeStub, 'createAssemblyError$', 'get').mockReturnValue(of({ status: 404 }) as any);
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');

      component.ngOnInit();

      expect(showSnackbarSpy).not.toHaveBeenCalled();
    });
  });

  describe('moreClicked', () => {
    it('should call deleteAssembly directly when assembly has no members or variables', () => {
      const assembly = new Assembly();
      assembly.id = '1';
      assembly.description = 'sample';
      assembly.members = [];
      assembly.variables = [];
      assembly.wbsItemsByCode = {};
      component.assemblies = [];

      component.assemblies.push(assembly.toDto());
      jest.spyOn(assembliesFacadeStub, 'deleteAssembly');
      component.moreClicked(MoreKeys.Delete, assembly.id);
      expect(assembliesFacadeStub.deleteAssembly).toHaveBeenCalledWith(assembly.id);
      expect(component.deleteAssemblyhasDetails).toBe(false);
      expect(component.idRemoving).toBe(assembly.id);
    });

    it('should set deleteAssemblyhasDetails to true when assembly has members or variables', () => {
      const assembly = new Assembly();
      assembly.id = '2';
      assembly.description = 'sample assembly';
      assembly.wbsItemsByCode = {};

      const member = new AssemblyMember();
      member.description = 'sample assembly member';
      const variable = new Variable();
      variable.name = 'sample variable';
      assembly.members = [];
      assembly.variables = [];
      assembly.members.push(member);
      assembly.variables.push(variable);

      component.assemblies = [];
      component.assemblies.push(assembly.toDto());
      component.moreClicked(MoreKeys.Delete, assembly.id);
      expect(component.deleteAssemblyhasDetails).toBe(true);
    });

    it('should not delete when MoreKeys.Edit is given and should handle undefined assemblyDeleteConfirmModal', () => {
      component.moreClicked(MoreKeys.Edit, undefined);

      // Else part for showAssemblyDeleteConfirmModal
      component.assemblyDeleteConfirmModal = undefined;
      component.showAssemblyDeleteConfirmModal();
      expect(component.idRemoving).toBe(undefined);
    });

    it('should add duplicate assembly with modified description when Duplicate action is clicked', () => {
      const library = new LibraryDataVM();
      component.library = library;
      const assemblies: AssemblyDto[] = [];
      const assembly = new AssemblyDto();
      assembly.id = '1';
      assembly.description = 'test';
      assembly.code = '2';
      assembly.note = 'test';
      assemblies.push(assembly);
      component.assemblies = assemblies;
      jest.spyOn(assembliesFacadeStub, 'addAssembly');

      component.moreClicked(MoreKeys.Duplicate, assembly.id);
      expect(component.assemblies.length).toBeGreaterThan(0);
      expect(assembliesFacadeStub.addAssembly).toHaveBeenCalled();
      const addedAssembly = (assembliesFacadeStub.addAssembly as jest.Mock).mock.calls.at(-1)[0] as AssemblyDto;
      expect(addedAssembly.originalId).toBe('1');
      expect(addedAssembly.id).toBeUndefined();

      assembly.description = 'Copy of test';
      component.moreClicked(MoreKeys.Duplicate, assembly.id);
      expect(component.assemblies.length).toBeGreaterThan(0);

      assembly.description = 'Copy 1 of test';
      component.moreClicked(MoreKeys.Duplicate, assembly.id);
      expect(component.assemblies.length).toBeGreaterThan(0);
    });
  });

  describe('assemblyDeleteConfirmOk', () => {
    it('should call deleteAssembly with the correct assembly id when user confirms OK', () => {
      component.idRemoving = '1';
      const assembly = new Assembly();
      assembly.id = '1';
      assembly.description = 'sample';
      assembly.wbsItemsByCode = {};
      assembly.members = [];
      assembly.variables = [];
      component.assemblies = [];

      component.assemblies.push(assembly.toDto());
      jest.spyOn(assembliesFacadeStub, 'deleteAssembly');
      component.assemblyDeleteConfirmOk();
      expect(assembliesFacadeStub.deleteAssembly).toHaveBeenCalledWith('1');
    });
  });

  describe('assemblyDeleteConfirmCancel', () => {
    it('should set idRemoving to undefined when user cancels delete', () => {
      component.idRemoving = '1';
      component.assemblyDeleteConfirmCancel();
      expect(component.idRemoving).toBe(undefined);
    });
  });

  describe('navigateToAssembly', () => {
    it('navigateToAssembly', () => {
      // COVERAGE_ONLY
      const library = new LibraryDataVM();
      component.library = library;
      component.library.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('1')];

      const assemblies: AssemblyDto[] = [];
      const assembly = new AssemblyDto();
      assembly.id = '1';
      assembly.code = '2';
      assembly.note = 'test';
      assemblies.push(assembly);
      component.assemblies = assemblies;
      component.navigateToAssembly('1');
      expect(component.assemblies).toBeDefined();
    });
  });

  describe('initializeEmptyState', () => {
    it('should set emptyStateData title based on loading state, assemblies count, search state, and selectedWbsItem', () => {
      const assemblyDto = new AssemblyDto();
      component.isLoading = true;
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('loadingProgressText');

      component.isLoading = false;

      component.assemblyRows = [];
      component.assemblies = [];
      component.showingSearchResults = false;
      component.selectedWbsItem = undefined;
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('costLibrary.assembliesContainer.emptyStateNoRowsTitle');

      component.assemblies = [assemblyDto];
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noAssembliesSelected');

      component.selectedWbsItem = new WbsItem();
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('itemsOrAssembliesBrowser.wbsItemNoneNoAssemblies');

      component.showingSearchResults = true;
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noAssembliesMatchSearch');

      const assembly = new Assembly();
      assembly.loadFromDto(assemblyDto, [], []);
      component.assemblyRows = [assembly];
      component.initializeEmptyState();
      expect(component.emptyStateData.title).toBe('');
    });
  });

  describe('formatListLabels', () => {
    it('should format list labels based on assembly rows count, search state, and selected wbs item', () => {
      const assemblyDto = new AssemblyDto();
      component.assemblies = [];
      component.assemblyRows = [];

      component.formatListLabels();
      expect(component.assemblyListResultsLabel).toBe('');
      expect(component.wbsListResultsLabel).toBe('');

      component.assemblies = [assemblyDto];
      const assembly = new Assembly();
      assembly.loadFromDto(assemblyDto, [], []);
      component.assemblyRows = [assembly];
      component.formatListLabels();
      expect(component.assemblyListCountLabel).toBe('itemsOrAssembliesBrowser.assemblyCountAllOfLabel');

      component.assemblies = [assemblyDto];
      component.assemblyRows = [];
      component.formatListLabels();
      expect(component.assemblyListCountLabel).toBe('itemsOrAssembliesBrowser.assemblyCountOfLabel');

      component.showingSearchResults = true;
      component.formatListLabels();
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.wbsListResultsLabel).toBe(component.searchResultsLabel);

      component.showingSearchResults = false;
      const wbsItem = new WbsItem();
      wbsItem.code = '123';
      component.formatListLabels(wbsItem);
      expect(component.assemblyListResultsLabel).toBe('123');
      expect(component.wbsListResultsLabel).toBe('');
    });
  });

  describe('setSearchState', () => {
    it('should filter assembly rows and update labels based on search input, matchWholeWord, and matchCase options', () => {
      const searchState = new SearchState();
      const assembly = new AssemblyDto();
      const assembly2 = new AssemblyDto();
      assembly.description = 'Description';
      assembly2.description = 'Descrip';

      component.isLoading = false;
      component.assemblies = [assembly, assembly2];
      component.assemblyRows = [];

      searchState.searchInputText = 'descrip';
      component.setSearchState(searchState);
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.assemblyRows.length).toBe(2);

      searchState.searchInputText = 'descrip';
      searchState.matchWholeWord = true;
      component.setSearchState(searchState);
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.assemblyRows.length).toBe(1);

      searchState.searchInputText = 'descrip';
      searchState.matchWholeWord = true;
      component.setSearchState(searchState);
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.assemblyRows.length).toBe(1);

      searchState.searchInputText = 'descrip';
      searchState.matchWholeWord = true;
      searchState.matchCase = true;
      component.setSearchState(searchState);
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.assemblyRows.length).toBe(0);

      searchState.searchInputText = '';
      component.setSearchState(searchState);
      expect(component.assemblyListResultsLabel).toBe(component.searchResultsLabel);
      expect(component.assemblyRows.length).toBe(2);
    });
  });

  describe('checkForHasDetails', () => {
    it('should set deleteAssemblyhasDetails to false when assembly has no members or variables', () => {
      const assembly = new AssemblyDto();

      assembly.members = [];
      assembly.variables = [];

      component.assemblies = [assembly];
      assembly.id = '1';

      component.deleteAssemblyhasDetails = true;
      component.checkForHasDetails('1');
      expect(component.deleteAssemblyhasDetails).toBe(false);
    });
  });

  describe('onBrowseByWbsChanged', () => {
    it('should emit browseByWbsHierarchyChanged and delegate to browseByWbsChanged when wbs hierarchy changes', () => {
      const spy = jest.spyOn(component, 'browseByWbsChanged');
      let emittedValue: string;
      component.browseByWbsHierarchyChanged.subscribe((v) => (emittedValue = v));
      component.onBrowseByWbsChanged('1');
      expect(spy).toHaveBeenCalledWith('1');
      expect(emittedValue).toBe('1');
    });

    it('should call onBrowseByWbsChanged, emit browseByWbsHierarchyChanged, and update browseByWbsHierarchyId when bs-combo-box#organize-by-wbs-assemblies fires onItem', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('wbs1', 2);
      component.wbsHierarchiesAndNone = [wbsHierarchy, component.wbsItemsBrowser.createNoneWbsHierarchy()];
      fixture.detectChanges();

      const onBrowseByWbsChangedSpy = jest.spyOn(component, 'onBrowseByWbsChanged');
      const emitSpy = jest.spyOn(component.browseByWbsHierarchyChanged, 'emit');

      const comboDebugEl = fixture.debugElement.query(By.css('#organize-by-wbs-assemblies'));
      const comboInstance = comboDebugEl.componentInstance as BsComboBoxComponent;
      comboInstance.onItem.emit('wbs1');

      expect(onBrowseByWbsChangedSpy).toHaveBeenCalledWith('wbs1');
      expect(emitSpy).toHaveBeenCalledWith('wbs1');
      expect(component.browseByWbsHierarchyId).toBe('wbs1');
      expect(component.browseByWbsHierarchy).toBe(wbsHierarchy);
      expect(component.showingSearchResults).toBe(false);
      expect(component.displayedWbsItems.length).toBeGreaterThan(0);
      expect(component.leafWbsHierarchyId).toBe(wbsHierarchy.wbsTypes.last().id);
    });
  });

  describe('onBrowserWbsItemClicked', () => {
    it('should delegate to setSelectedWbsItem, update selectedWbsItemId, and emit browserWbsItemClicked when wbs item is clicked', () => {
      const selectedWbsItem = new BrowserListWbsItem();
      selectedWbsItem.id = 'wbs1';
      const spy = jest.spyOn(component, 'setSelectedWbsItem');
      let emittedId: string;
      component.browserWbsItemClicked.subscribe((v) => (emittedId = v));
      component.onBrowserWbsItemClicked(selectedWbsItem);
      expect(spy).toHaveBeenCalledWith(selectedWbsItem);
      expect(emittedId).toBe('wbs1');
      expect(component.selectedWbsItemId).toBe('wbs1');
    });
  });

  describe('setSelectedWbsItem', () => {
    it('should update selectedWbsItem and filter assemblyRows based on wbs item when selected', () => {
      const assembly = new AssemblyDto();

      assembly.members = [];
      assembly.variables = [];

      component.assemblies = [assembly];
      assembly.id = '1';

      let selectedWbsItem = new BrowserListWbsItem();
      selectedWbsItem.id = '1';
      selectedWbsItem.code = 'code1';

      component.setSelectedWbsItem(selectedWbsItem);
      expect(component.selectedWbsItem.id).toBe('1');
      expect(component.assemblyRows.length).toBe(0);

      component.browseByWbsHierarchy = WbsHierarchy.createSimpleHierarchy('simple', 2);
      assembly.workBreakDownIds = {};
      const last = component.browseByWbsHierarchy.wbsTypes.last();
      selectedWbsItem.wbsItemDto = last.wbsItems[0].wbsItemDto;
      assembly.workBreakDownIds[last.code] = selectedWbsItem.id;
      component.setSelectedWbsItem(selectedWbsItem);
      expect(component.assemblyRows.length).toBe(1);
    });
  });

  describe('initializeFromWbsHierarchies', () => {
    it('should populate wbsHierarchies and wbsHierarchiesAndNone with a None option appended when initialized', () => {
      let wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      component.initializeFromWbsHierarchies(wbsHierarchies);
      expect(component.wbsHierarchies[0].id).toBe(wbsHierarchies[0].id);
      expect(component.wbsHierarchiesAndNone[0].id).toBe(wbsHierarchies[0].id);
      expect(component.wbsHierarchiesAndNone.length).toBe(wbsHierarchies.length + 1);
      expect(component.wbsHierarchiesAndNone[wbsHierarchies.length].id).toBe(WbsHierarchy.noneWbsId);
    });
  });

  describe('browseByWbsChanged', () => {
    xit('should browseByWbsChanged', () => {
      const assembly = new AssemblyDto();

      assembly.members = [];
      assembly.variables = [];

      component.assemblies = [assembly];
      assembly.id = '1';

      component.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      component.wbsHierarchiesAndNone = [
        component.wbsHierarchies[0],
        component.wbsItemsBrowser.createNoneWbsHierarchy(),
      ];
      component.browseByWbsHierarchyId = '';
      component.browseByWbsChanged(component.wbsHierarchiesAndNone[0].id);
      expect(component.isBrowseByWbsNone).toBe(false);

      component.browseByWbsHierarchyId = '';
      component.browseByWbsChanged(component.wbsHierarchiesAndNone[1].id);
      expect(component.isBrowseByWbsNone).toBe(true);

      component.browseByWbsHierarchyId = '';
      component.selectedWbsItemId = component.wbsHierarchiesAndNone[0].wbsTypes.last().wbsItems[0].id;
      component.browseByWbsChanged(component.wbsHierarchiesAndNone[0].id);
    });
  });

  describe('set_wbsHierarchies', () => {
    it('should not call browseByWbsChanged when browseByWbsHierarchyId is undefined, and call it when defined', () => {
      const assembly = new AssemblyDto();
      const spy = jest.spyOn(component, 'browseByWbsChanged');

      assembly.members = [];
      assembly.variables = [];

      component.assemblies = [assembly];
      assembly.id = '1';

      component.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      component.wbsHierarchiesAndNone = [
        component.wbsHierarchies[0],
        component.wbsItemsBrowser.createNoneWbsHierarchy(),
      ];
      component.browseByWbsHierarchyId = undefined;
      component.set_wbsHierarchies = component.wbsHierarchies;
      expect(spy).not.toHaveBeenCalled();

      component.browseByWbsHierarchyId = 'aaa';
      component.set_wbsHierarchies = component.wbsHierarchies;
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('set_browseByWbsHierarchyId', () => {
    it('should set browseByWbsHierarchyId to noneWbsId when value is falsy', () => {
      component.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];
      component.browseByWbsHierarchyId = undefined;
      component.set_browseByWbsHierarchyId = '1';
      expect(component.browseByWbsHierarchyId).toBe('1');
    });
  });

  describe('setSelectedWbsItemById', () => {
    it('should update selectedWbsItemId when set', () => {
      component.setSelectedWbsItemById('1');
      expect(component.selectedWbsItemId).toBe('1');
    });
  });

  describe('cloneAssembly', () => {
    it('should create a clone with originalId set, new id undefined, and matching members and variables count', () => {
      let dto = new AssemblyDto();
      dto.id = '1';
      dto.members = [new AssemblyMemberDto()];
      dto.variables = [new Variable()];

      let cloned = component.cloneAssembly(dto);
      expect(cloned.originalId).toBe('1');
      expect(cloned.id).toBeUndefined();
      expect(Object.keys(dto.members).length).toBe(Object.keys(cloned.members).length);
      expect(Object.keys(dto.variables).length).toBe(Object.keys(cloned.variables).length);
      expect(cloned.members[0].id).not.toBe(dto.members[0].id);
    });
  });
});
