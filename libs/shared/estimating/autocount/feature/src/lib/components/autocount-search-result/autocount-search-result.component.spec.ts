import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import {
  DxoTooltipTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountSearchResultComponent } from './autocount-search-result.component';

describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;
  let autocountFacade: AutocountFacade;
  let searchResultService: SearchResultService;
  let mepDialogService: MepDialogService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      uncountedMatches$: EMPTY,
      selectedSearch$: EMPTY,
      selectedSearchId$: EMPTY,
      areAllUncountedMatchesSelected$: EMPTY,
      isAnyUncountedMatchSelected$: EMPTY,
      remainingSelectionCount$: EMPTY,
    });
    spyOnAllFunctions(autocountFacade);

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    mepDialogService = MockService(MepDialogService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        FormsModule
      ],
      declarations: [
        AutoCountSearchResultComponent,
        MockComponent(AutocountResultMatchesComponent),
        MockComponent(StyleSelectorComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(AutocountDrawComponent),
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
      ],
      providers: [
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

  describe('init', () => {
    it('should init', () => {
      autocountFacade.selectedSearchId$ = of('selected-search-id');
      autocountFacade.areAllUncountedMatchesSelected$ = of(true);
      autocountFacade.isAnyUncountedMatchSelected$ = of(true);
      autocountFacade.remainingSelectionCount$ = of(4);
      spyOn(createComponent().autoDrawComponent, 'init');

      component.init('search-id', 'sub-search-id', 90);

      expect(component.autoDrawComponent.init).toHaveBeenCalledWith('search-id', 'sub-search-id', 90);
      expect(component.selectedSearchId).toEqual('selected-search-id');
      expect(component.subSearchId).toEqual('sub-search-id');
      expect(component.drawingRotation).toEqual(90);
      expect(component.allUncountedMatchesSelected).toEqual(true);
      expect(component.isAnyMatchSelected).toEqual(true);
      expect(component.remainingSelectionCount).toEqual(4);
    });
  });

  describe('selectAll', () => {
    it('should select all matches based on the state', () => {
      createComponent();
      spyOn(component.autoDrawComponent, 'selectAll');

      component.selectAll(true);

      expect(component.autoDrawComponent.selectAll).toHaveBeenCalledWith(true);
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should activate review on drawing mode', () => {
      createComponent();

      component.onReviewOnDrawing();

      expect(autocountFacade.reviewOnDrawing).toHaveBeenCalled();
    });
  });

  describe('onClose', () => {
    it('should emit close', () => {
      createComponent();
      const closedSpy = spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should delete the selected matches', () => {
      const afterClosedS = new BehaviorSubject<boolean>(false);
      mepDialogService.deleteConfirmation = jasmine.createSpy().and.returnValue({ afterClosed$: afterClosedS });

      createComponent().deleteSelectedMatches();

      expect(autocountFacade.deleteSelectedMatches).not.toHaveBeenCalled();
      afterClosedS.next(true);
      expect(autocountFacade.deleteSelectedMatches).toHaveBeenCalled();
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

  describe('autoCountSelectAllResultsInput', () => {
    const getInput = () => fixture.nativeElement.querySelector('#autoCountSelectAllResultsInput') as HTMLInputElement;

    it('should be checked if all matches are selected', fakeAsync(() => {
      autocountFacade.areAllUncountedMatchesSelected$ = of(true);

      createComponent().init('test-search-id');
      fixture.detectChanges();
      tick();

      expect(getInput().checked).toBe(true);
    }));

    it('should be unchecked if NOT all matches are selected', fakeAsync(() => {
      autocountFacade.areAllUncountedMatchesSelected$ = of(false);

      createComponent().init('test-search-id');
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
        layerId: 'layerId',
        subSearches: [],
        totalCounted: 0,
        isAutomated: false,
      };
    });

    it('should emit defineSecondarySearchArea and close modal window', () => {
      const match = matches[0];
      autocountFacade.selectedSearchId$ = of(searchResult.searchId);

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
