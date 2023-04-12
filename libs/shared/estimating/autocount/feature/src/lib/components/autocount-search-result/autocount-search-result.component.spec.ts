import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  Match,
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import {
  DxoTooltipTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountSearchResultComponent } from './autocount-search-result.component';

describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;
  let autocountFacade: AutocountFacade;
  let stylesFacade: StylesFacade;
  let layersFacade: LayersFacade;
  let searchResultService: SearchResultService;
  let mepDialogService: MepDialogService;
  let cropImageService: CropImageService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);
    stylesFacade.activeStyleId$ = of('active-style-id');
    stylesFacade.companyStyles$ = NEVER;

    layersFacade = MockService(LayersFacade);
    spyOnAllFunctions(layersFacade);
    layersFacade.activeLayer$ = of({ id: 'layeId', nodeName: 'layerName', forestId: 'forestId', treeId: 'treeId' });

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    mepDialogService = MockService(MepDialogService);

    cropImageService = MockService(CropImageService);
    spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(['__test__']));

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, FormsModule],
      declarations: [
        AutoCountSearchResultComponent,
        MockComponent(AutocountResultMatchesComponent),
        MockComponent(StyleSelectorComponent),
        MockComponent(LayerSelectorComponent),
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: SearchResultService,
          useValue: searchResultService,
        },
        {
          provide: MepDialogService,
          useValue: mepDialogService,
        },
        {
          provide: CropImageService,
          useValue: cropImageService,
        },
        {
          provide: StylesFacade,
          useValue: stylesFacade,
        },
        {
          provide: LayersFacade,
          useValue: layersFacade,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // making sure we don't reuse values from a previous test
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutoCountSearchResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('onClose', () => {
    it('should emit close', () => {
      createComponent();
      const closedSpy = spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('onEditSearch', () => {
    it('should emit editSearch', () => {
      createComponent();
      const editSearchSpy = spyOn(component.editSearch, 'emit');

      component.onEditSearch();

      expect(editSearchSpy).toHaveBeenCalled();
    });
  });

  describe('onSelectedAutoCountStyleChanged', () => {
    it('should set selectedAutoCountStyleId when onSelectedAutoCountStyleChanged() is called', () => {
      createComponent().onSelectedAutoCountStyleChanged('id-1');
      fixture.detectChanges();
      expect(component.selectedAutoCountStyleId).toEqual('id-1');
    });
  });

  describe('onSelectedAutoCountLayerChanged', () => {
    it('should set selectedAutoCountLayer and default style when onSelectedAutoCountLayerChanged() is called', () => {
      const selectedLayer = {
        id: 'id-1',
        nodeName: 'layer',
        treeId: 'treeId',
        forestId: 'forestId',
        metadata: { styleReferenceId: 'styleId' },
      };
      createComponent().onSelectedAutoCountLayerChanged(selectedLayer);
      fixture.detectChanges();
      expect(component.selectedAutoCountStyleId).toEqual('styleId');
      expect(component.selectedAutoCountLayer).toEqual(selectedLayer);
    });

    it('should set selectedAutoCountLayer and not change selected style when onSelectedAutoCountLayerChanged() is called', () => {
      const selectedLayer = { id: 'id-1', nodeName: 'layer', treeId: 'treeId', forestId: 'forestId' };
      createComponent().onSelectedAutoCountLayerChanged(selectedLayer);
      component.selectedAutoCountStyleId = 'styleId2';
      fixture.detectChanges();
      expect(component.selectedAutoCountStyleId).toEqual('styleId2');
      expect(component.selectedAutoCountLayer).toEqual(selectedLayer);
    });
  });

  describe('init', () => {
    let searchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match2',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match3',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match4',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
      ];

      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: matches,
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should set selected search result', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.searchId).toBe(searchResult.searchId);
      expect(component.subSearchId).toBe(undefined);
      expect(component.searchResult).toBe(searchResult);
    });

    it('should set selected search id', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.searchId).toEqual(searchResult.searchId);
    });

    it('should set selectedAutoCountStyleId as the active style id of the drawing', () => {
      stylesFacade.activeStyleId$ = of('active_style_id');
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.selectedAutoCountStyleId).toEqual('active_style_id');
    });

    it('should set selectedAutoCountLayer as the active layer of the drawing', () => {
      const expectedLayer = { id: 'expectedLayerId', nodeName: 'layerName', forestId: 'forestId', treeId: 'treeId' };
      layersFacade.activeLayer$ = of(expectedLayer);
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.selectedAutoCountLayer).toEqual(expectedLayer);
    });

    it('should set filtered matches as empty if no searchResults are returned', () => {
      autocountFacade.activeDrawingSearches$ = of([]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.searchId).toBe(undefined);
      expect(component.subSearchId).toBe(undefined);
      expect(component.searchResult).toBe(undefined);
      expect(component.filteredMatches).toEqual([]);
    });

    it('should set sort all search result matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      expect(component.searchId).toBe(searchResult.searchId);
      expect(component.subSearchId).toBe(undefined);
      expect(component.searchResult).toBe(searchResult);

      expect(component.filteredMatches[0].confidence).toEqual(1.0);
      expect(component.filteredMatches[1].confidence).toEqual(0.95);
      expect(component.filteredMatches[2].confidence).toEqual(0.84);
      expect(component.filteredMatches[3].confidence).toEqual(0.8);
    });

    it('should set match.selected for all found matches', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: searchResult.searchId,
          className: 'match1',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match2',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match3',
          selected: true,
        },
        {
          searchId: searchResult.searchId,
          className: 'match4',
          selected: true,
        },
      ];
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      createComponent().init(searchResult.searchId);

      expect(component.searchId).toBe(searchResult.searchId);
      expect(component.subSearchId).toBe(undefined);
      expect(component.searchResult).toBe(searchResult);

      component.filteredMatches.forEach((match) => {
        expect(match.selected).toBeTruthy();
      });
    });

    it('should not set match.selected if cannot find matches', () => {
      const selectedMatches: MatchSelection[] = [
        {
          searchId: searchResult.searchId,
          className: 'match5',
          selected: true,
        },
      ];
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      createComponent().init(searchResult.searchId);

      expect(component.filteredMatches.every((m) => m.selected)).toBe(false);
    });

    it('should set the subSearchResult as searchResult when subSearchId is defined', () => {
      const subSearchId = 'subSearchId';
      const subSearchResult: SearchResult = {
        searchId: subSearchId,
        name: 'subSearchResult_name',
        matches: [
          {
            centerX: 10,
            centerY: 12,
            className: 'subSearchMatchClassName',
          },
        ],
      } as SearchResult;

      searchResult.subSearches = [subSearchResult];

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId, subSearchId);

      fixture.detectChanges();

      expect(component.searchId).toEqual(searchResult.searchId);
      expect(component.searchResult.searchId).toEqual(subSearchId);
      expect(component.subSearchId).toEqual(subSearchId);
    });

    it('should call cropImageService.getDataUrls for each filtered match', fakeAsync(() => {
      searchResult.matches[0].counted = true;
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId, undefined, 0);

      for (let i = 1; i < searchResult.matches.length; i++) {
        const match = searchResult.matches[i];
        const patternSearchArea: PatternSearchArea[] = [
          {
            patternHeight: match.height,
            patternWidth: match.width,
            patternX: match.centerX,
            patternY: match.centerY,
          },
        ];

        expect(cropImageService.getDataUrls).toHaveBeenCalledWith(patternSearchArea, searchResult.url, 50, 0);
      }
      expect(cropImageService.getDataUrls).toHaveBeenCalledTimes(3);
    }));

    describe('when search results are updated (observable emits again)', () => {
      it('should update the matches, but not the confidence or style', () => {
        const activeDrawingSearchesSubject = new BehaviorSubject([searchResult]);
        autocountFacade.activeDrawingSearches$ = activeDrawingSearchesSubject.asObservable();
        autocountFacade.selectedMatches$ = autocountFacade.activeDrawingSearches$.pipe(
          map((searches) =>
            searches[0].matches.map((m) => ({ className: m.className, searchId: searches[0].searchId, selected: true }))
          )
        );

        createComponent().init(searchResult.searchId);

        component.selectedAutoCountStyleId = 'changed-style-id';
        component.currentConfidence = 11;

        const updatedSearchResult: SearchResult = JSON.parse(JSON.stringify(searchResult));
        updatedSearchResult.matches.splice(2, 1);
        activeDrawingSearchesSubject.next([updatedSearchResult]);

        expect(component.filteredMatches.length).toBe(3);
        expect(component.selectedAutoCountStyleId).toBe('changed-style-id');
        expect(component.currentConfidence).toBe(11);
      });
    });

    describe('when selected matches are updated (observable emits again)', () => {
      it('should set isAnyMatchSelected to false if there are no selected matches', () => {
        const selectedMatchesSubject = new BehaviorSubject(
          searchResult.matches.map((m) => ({
            className: m.className,
            searchId: searchResult.searchId,
            selected: true,
          }))
        );
        autocountFacade.activeDrawingSearches$ = of([searchResult]);
        autocountFacade.selectedMatches$ = selectedMatchesSubject.asObservable();

        createComponent().init(searchResult.searchId);

        const nextMatchSelections = searchResult.matches.map((m) => ({
          className: m.className,
          searchId: searchResult.searchId,
          selected: false,
        }));
        selectedMatchesSubject.next(nextMatchSelections);

        expect(component.isAnyMatchSelected).toBe(false);
      });

      it('should set isAnyMatchSelected to true if any match is selected', () => {
        const selectedMatchesSubject = new BehaviorSubject(
          searchResult.matches.map((m) => ({
            className: m.className,
            searchId: searchResult.searchId,
            selected: true,
          }))
        );
        autocountFacade.activeDrawingSearches$ = of([searchResult]);
        autocountFacade.selectedMatches$ = selectedMatchesSubject.asObservable();

        createComponent().init(searchResult.searchId);

        const nextMatchSelections = searchResult.matches.map((m) => ({
          className: m.className,
          searchId: searchResult.searchId,
          selected: false,
        }));
        nextMatchSelections[1].selected = true;
        selectedMatchesSubject.next(nextMatchSelections);

        expect(component.isAnyMatchSelected).toBe(true);
      });
    });
  });

  describe('selectAll', () => {
    let searchResult: SearchResult;
    let matches: MatchExtended[];
    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match2',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match3',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: true,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match4',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: false,
        },
      ];
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };

      createComponent();
      component.filteredMatches = matches;
      component.searchResult = searchResult;
    });

    it('should select all filtered matches if given state is true', () => {
      const selectedMatches: MatchSelection[] = [];
      component.filteredMatches.forEach((match) => {
        selectedMatches.push({
          searchId: '_searchId_',
          className: match.className,
          selected: true,
        });
      });

      component.selectAll(true);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });

    it('should deselect all filtered matches if given state is false', () => {
      const selectedMatches: MatchSelection[] = [];
      component.filteredMatches.forEach((match) => {
        selectedMatches.push({
          searchId: '_searchId_',
          className: match.className,
          selected: false,
        });
      });

      component.selectAll(false);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should delete selected matches, if delete is confirmed in dialog', () => {
      spyOn(mepDialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      createComponent().deleteSelectedMatches();
      expect(autocountFacade.deleteSelectedMatches).toHaveBeenCalled();
    });

    it('should NOT delete selected matches, if delete is NOT confirmed in dialog', () => {
      spyOn(mepDialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      createComponent().deleteSelectedMatches();
      expect(autocountFacade.deleteSelectedMatches).not.toHaveBeenCalled();
    });
  });

  describe('autoCountSelectAllResultsInput', () => {
    const getInput = () => fixture.nativeElement.querySelector('#autoCountSelectAllResultsInput') as HTMLInputElement;

    it('should be checked if all matches are selected', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([
        {
          searchId: 'test-search-id',
          matches: [{ className: 'name1' }, { className: 'name2' }],
        },
      ] as SearchResult[]);
      autocountFacade.selectedMatches$ = of([
        { className: 'name1', selected: true },
        { className: 'name2', selected: true },
      ] as MatchSelection[]);

      createComponent().init('test-search-id');
      fixture.detectChanges();
      tick();

      expect(getInput().checked).toBe(true);
    }));

    it('should be unchecked if NOT all matches are selected', fakeAsync(() => {
      autocountFacade.activeDrawingSearches$ = of([
        {
          searchId: 'test-search-id',
          matches: [{ className: 'name1' }, { className: 'name2' }],
        },
      ] as SearchResult[]);
      autocountFacade.selectedMatches$ = of([
        { className: 'name1', selected: false },
        { className: 'name2', selected: true },
      ] as MatchSelection[]);

      createComponent().init('test-search-id');
      fixture.detectChanges();
      tick();

      expect(getInput().checked).toBe(false);
    }));

    it('unchecking should deselect all', () => {
      createComponent();
      spyOn(component, 'selectAll');
      const input = getInput();
      input.checked = true;

      input.click(); // uncheck

      expect((component.selectAll as jasmine.Spy).calls.mostRecent().args[0]).toBe(false);
    });

    it('checking should select all', () => {
      createComponent();
      spyOn(component, 'selectAll');
      const input = getInput();
      input.checked = false;

      input.click(); // check

      expect((component.selectAll as jasmine.Spy).calls.mostRecent().args[0]).toBe(true);
    });
  });

  describe('isValidDate', () => {
    it('should be a valid date', () => {
      expect(createComponent().isValidDate('11/02/2021 07:20')).toEqual(true);
    });

    [null, undefined, '', '_test_'].forEach((value) =>
      it('should be an invalid date', () => {
        expect(createComponent().isValidDate(value)).toBeFalsy();
      })
    );
  });

  describe('formatConfidence()', () => {
    it('result should contain %', () => {
      expect(createComponent().formatConfidence(80)).toEqual('80%');
    });
  });

  describe('onChangedSearchConfidence()', () => {
    let searchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
      ];
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: matches,
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should select search matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      const selectedMatches: MatchSelection[] = [];
      component.filteredMatches.forEach((match) => {
        const matchConfidence = match.confidence * 100;
        selectedMatches.push({
          searchId: searchResult.searchId,
          className: match.className,
          selected: matchConfidence >= 90,
        });
      });

      component.onChangedSearchConfidence(90);

      expect(autocountFacade.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should emit onReviewOnDrawing', () => {
      const searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: '',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.8,
            orientation: 10,
            height: 10,
            width: 10,
            counted: true,
            selected: true,
            imgDataURL: '',
          },
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: '',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.95,
            orientation: 10,
            height: 10,
            width: 10,
            counted: false,
            selected: true,
            imgDataURL: '',
          },
        ],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      const matches = searchResult.matches.map((match) => ({ ...match }));
      createComponent().init(searchResult.searchId);

      const reviewResult: ResultsToDraw = {
        searchId: searchResult.searchId,
        matches: matches,
      };

      const reviewOnDrawingSpy = spyOn(component.reviewOnDrawing, 'emit');

      component.onReviewOnDrawing();

      expect(reviewOnDrawingSpy).toHaveBeenCalledWith(reviewResult);
    });
  });

  describe('onDrawAndCloseSearchResults', () => {
    let searchResult: SearchResult;
    let selectedMatches: MatchSelection[];
    let styles: Style[];
    let layers: LayerNode[];

    beforeEach(() => {
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: 'match1',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.8,
            orientation: 10,
            height: 10,
            width: 10,
            counted: false,
          },
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: 'match2',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.95,
            orientation: 10,
            height: 10,
            width: 10,
            counted: false,
          },
        ],
        rotations: [],
        styleId: null,
        subSearches: [],
        totalCounted: 0,
      };
      selectedMatches = [{ searchId: searchResult.searchId, className: 'match2', selected: true }];
      styles = [
        {
          id: '1',
          name: 'style1',
          pointStyle: 'arrow',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.DashDot,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id1',
        },
        {
          id: '2',
          name: 'style2',
          pointStyle: 'square',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.Dotted,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id2',
        },
      ];
      layers = [
        { id: 'layerId1', nodeName: 'layerName1', forestId: 'forestId', treeId: 'treeId' },
        { id: 'layefId2', nodeName: 'layerName2', forestId: 'forestId', treeId: 'treeId' },
      ];
    });

    it('onDrawAndCloseSearchResults: should emit drawAutoCountResults with the selected matches, style, and layer', () => {
      const selectedMatchesSubject$ = new BehaviorSubject(selectedMatches);

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = selectedMatchesSubject$;

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      layersFacade.activeLayer$ = of(layers[0]);

      createComponent().init(searchResult.searchId);

      const drawAutoCountResultsEmit = spyOn(component.drawAutoCountResults, 'emit');

      {
        component.onDrawAndCloseSearchResults();

        const latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

        const resultsToDraw: ResultsToDraw = {
          searchId: searchResult.searchId,
          matches: [{ ...searchResult.matches[1], selected: true }],
          style: styles[0],
          layer: layers[0],
        };
        expect(latestEmit).toEqual(resultsToDraw);

        drawAutoCountResultsEmit.calls.reset();
      }

      {
        selectedMatchesSubject$.next([{ searchId: searchResult.searchId, className: 'match1', selected: true }]);

        component.onSelectedAutoCountStyleChanged('2');
        component.onSelectedAutoCountLayerChanged(layers[1]);
        fixture.detectChanges();
        component.onDrawAndCloseSearchResults();

        const resultsToDraw: ResultsToDraw = {
          searchId: searchResult.searchId,
          matches: [{ ...searchResult.matches[0], selected: true }],
          style: styles[1],
          layer: layers[1],
        };
        const latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

        expect(latestEmit).toEqual(resultsToDraw);
      }
    });

    it('should emit close search results modal on drawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      createComponent().init(searchResult.searchId);

      const closedSpy = spyOn(component.close, 'emit');

      component.onDrawAndCloseSearchResults();

      expect(closedSpy).toHaveBeenCalled();
    });

    it('should deselect search results modal on drawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      createComponent().init(searchResult.searchId);

      const deselectSpy = spyOn(component, 'selectAll');

      component.onDrawAndCloseSearchResults();

      expect(deselectSpy).toHaveBeenCalledOnceWith(false);
    });

    it('should not emit drawAutoCountResults if no matches are selected', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      const drawAutoCountResultsSpy = spyOn(component.drawAutoCountResults, 'emit');
      component.filteredMatches.forEach((match) => {
        match.selected = false;
      });

      component.onDrawAndCloseSearchResults();

      expect(drawAutoCountResultsSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDrawAndContinueSearchResults', () => {
    let searchResult: SearchResult;
    let selectedMatches: MatchSelection[];
    let styles: Style[];
    let layers: LayerNode[];

    beforeEach(() => {
      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: 'match1',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.8,
            orientation: 10,
            height: 10,
            width: 10,
            counted: false,
          },
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: 'match2',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.95,
            orientation: 10,
            height: 10,
            width: 10,
            counted: false,
          },
        ],
        rotations: [],
        styleId: null,
        subSearches: [],
        totalCounted: 0,
      };
      selectedMatches = [{ searchId: searchResult.searchId, className: 'match2', selected: true }];
      styles = [
        {
          id: '1',
          name: 'style1',
          pointStyle: 'arrow',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.DashDot,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id1',
        },
        {
          id: '2',
          name: 'style2',
          pointStyle: 'square',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.Dotted,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id2',
        },
      ];
      layers = [
        { id: 'layerId1', nodeName: 'layerName1', forestId: 'forestId', treeId: 'treeId' },
        { id: 'layefId2', nodeName: 'layerName2', forestId: 'forestId', treeId: 'treeId' },
      ];
    });

    it('onDrawAndContinueSearchResults: should emit drawAutoCountResults with the selected matches, style and layer', () => {
      const selectedMatchesSubject$ = new BehaviorSubject(selectedMatches);

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = selectedMatchesSubject$;

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      layersFacade.activeLayer$ = of(layers[0]);

      createComponent().init(searchResult.searchId);

      const drawAutoCountResultsEmit = spyOn(component.drawAutoCountResults, 'emit');

      {
        component.onDrawAndContinueSearchResults();

        const latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

        const resultsToDraw: ResultsToDraw = {
          searchId: searchResult.searchId,
          matches: [{ ...searchResult.matches[1], selected: true }],
          style: styles[0],
          layer: layers[0],
        };
        expect(latestEmit).toEqual(resultsToDraw);

        drawAutoCountResultsEmit.calls.reset();
      }

      {
        selectedMatchesSubject$.next([{ searchId: searchResult.searchId, className: 'match1', selected: true }]);

        component.onSelectedAutoCountStyleChanged('2');
        component.onSelectedAutoCountLayerChanged(layers[1]);
        fixture.detectChanges();
        component.onDrawAndContinueSearchResults();

        const resultsToDraw: ResultsToDraw = {
          searchId: searchResult.searchId,
          matches: [{ ...searchResult.matches[0], selected: true }],
          style: styles[1],
          layer: layers[1],
        };
        const latestEmit = drawAutoCountResultsEmit.calls.mostRecent().args[0];

        expect(latestEmit).toEqual(resultsToDraw);
      }
    });

    it('should deselect search results modal on drawSearchResults', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      createComponent().init(searchResult.searchId);

      const selectAllSpy = spyOn(component, 'selectAll');

      component.onDrawAndContinueSearchResults();

      expect(selectAllSpy).toHaveBeenCalledOnceWith(false);
    });

    it('should not emit drawAutoCountResults if no matches are selected', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent().init(searchResult.searchId);

      const drawAutoCountResultsSpy = spyOn(component.drawAutoCountResults, 'emit');
      component.filteredMatches.forEach((match) => {
        match.selected = false;
      });

      component.onDrawAndContinueSearchResults();

      expect(drawAutoCountResultsSpy).not.toHaveBeenCalled();
    });

    it(`should NOT close search results modal on 'Draw and Continue' button click`, () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of(selectedMatches);

      stylesFacade.activeStyleId$ = of('1');
      stylesFacade.companyStyles$ = of(styles);

      createComponent().init(searchResult.searchId);

      const closedSpy = spyOn(component.close, 'emit');

      component.onDrawAndContinueSearchResults();

      expect(closedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDefineSecondarySearchArea()', () => {
    let searchResult: SearchResult;
    let matches: Match[];

    beforeEach(() => {
      matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
        },
      ];

      searchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: matches,
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
      };
    });

    it('should emit defineSecondarySearchArea and close modal window', () => {
      const match = matches[0];

      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      autocountFacade.selectedMatches$ = of([]);

      createComponent();

      const closedSpy = spyOn(component.close, 'emit');
      const defineSecondarySearchAreaSpy = spyOn(component.defineSecondarySearchArea, 'emit');

      component.init(searchResult.searchId);
      component.onDefineSecondarySearchArea(match);

      expect(defineSecondarySearchAreaSpy).toHaveBeenCalledWith({
        centerX: match.centerX,
        centerY: match.centerY,
        height: match.height,
        searchId: searchResult.searchId,
        width: match.width,
        orientation: match.orientation,
      });
      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('getSearchTitle()', () => {
    it('should call SearchResultService to get title of search result', () => {
      createComponent().getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({} as any);
    });
  });
});
