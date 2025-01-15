import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, MatchExtended, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import {
  DxoTooltipTestDoubleComponent,
  DxSliderTestDoubleComponent,
  DxTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountReviewInGridComponent } from './autocount-review-in-grid.component';

describe('AutoCountReviewInGridComponent', () => {
  let component: AutoCountReviewInGridComponent;
  let fixture: ComponentFixture<AutoCountReviewInGridComponent>;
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
          },
        }),
        FormsModule,
      ],
      declarations: [
        AutoCountReviewInGridComponent,
        MockComponent(AutocountResultMatchesComponent),
        MockComponent(StyleSelectorComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(AutocountDrawComponent),
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        DxTooltipTestDoubleComponent,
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
    fixture = TestBed.createComponent(AutoCountReviewInGridComponent);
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
      jest.spyOn(createComponent().autoDrawComponent, 'init');

      component.init('search-id', 'sub-search-id', 90);

      expect(component.autoDrawComponent.init).toHaveBeenCalledWith('search-id', 'sub-search-id', 90);
      expect(component.subSearchId).toEqual('sub-search-id');
      expect(component.drawingRotation).toEqual(90);
    });
  });

  describe('selectedSearchStartDate$', () => {
    it('should emit the correct start date', (done) => {
      autocountFacade.selectedSearch$ = of({
        startDate: '2024-04-17T00:00:00',
        isAutomated: false,
      } as SearchResult);

      createComponent();

      component.selectedSearchStartDate$.subscribe((date) => {
        expect(date).toEqual('2024-04-17T00:00:00');
        done();
      });
    });

    it('should not emit a value when start date is invalid', (done) => {
      autocountFacade.selectedSearch$ = of({
        startDate: 'invalid-date',
        isAutomated: false,
      } as SearchResult);

      createComponent();

      let emitted = false;
      component.selectedSearchStartDate$.subscribe({
        next: () => {
          emitted = true;
        },
        complete: () => {
          expect(emitted).toBeFalse();
          done();
        },
      });
    });
  });

  describe('searchTitle$', () => {
    it('should call SearchResultService to get title of search result', () => {
      const searchResult = { startDate: '1900-01-01', name: 'test' } as SearchResult;
      autocountFacade.selectedSearch$ = of(searchResult);
      createComponent();
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith(searchResult);
    });

    it('should emit the correct search title', (done) => {
      autocountFacade.selectedSearch$ = of({
        name: 'test-search',
      } as SearchResult);

      jest.spyOn(searchResultService, 'getSearchTitle').mockReturnValue('test-search');

      createComponent();

      component.searchTitle$.subscribe((searchTitle) => {
        expect(searchTitle).toEqual('test-search');
        done();
      });
    });
  });

  describe('selectedSearchId$', () => {
    it('should emit the selected search id', (done) => {
      autocountFacade.selectedSearchId$ = of('selected-search-id');

      createComponent();

      component.selectedSearchId$.subscribe((searchId) => {
        expect(searchId).toEqual('selected-search-id');
        done();
      });
    });
  });

  describe('selectedSearch$', () => {
    it('should emit the selected search', (done) => {
      const searchResult = { startDate: '1900-01-01', name: 'test', isAutomated: true } as SearchResult;
      autocountFacade.selectedSearch$ = of(searchResult);

      createComponent();

      component.selectedSearch$.subscribe((search) => {
        expect(search).toEqual(searchResult);
        done();
      });
    });
  });

  describe('isAutomatedSearch$', () => {
    it('should emit true if search is automated', (done) => {
      autocountFacade.selectedSearch$ = of({ isAutomated: true } as SearchResult);

      createComponent();

      component.isAutomatedSearch$.subscribe((isAutomated) => {
        expect(isAutomated).toBeTrue();
        done();
      });
    });

    it('should emit false if search is NOT automated', (done) => {
      autocountFacade.selectedSearch$ = of({ isAutomated: false } as SearchResult);

      createComponent();

      component.isAutomatedSearch$.subscribe((isAutomated) => {
        expect(isAutomated).toBeFalse();
        done();
      });
    });
  });

  describe('allUncountedMatchesSelected$', () => {
    it('should emit the correct value', (done) => {
      autocountFacade.areAllUncountedMatchesSelected$ = of(true);

      createComponent();

      component.allUncountedMatchesSelected$.subscribe((areAllSelected) => {
        expect(areAllSelected).toBeTrue();
        done();
      });
    });
  });

  describe('isAnyMatchSelected$', () => {
    it('should emit the correct value', (done) => {
      autocountFacade.isAnyUncountedMatchSelected$ = of(true);

      createComponent();

      component.isAnyMatchSelected$.subscribe((isAnySelected) => {
        expect(isAnySelected).toBeTrue();
        done();
      });
    });
  });

  describe('remainingSelectionCount$', () => {
    it('should emit the correct value', (done) => {
      autocountFacade.remainingSelectionCount$ = of(4);

      createComponent();

      component.remainingSelectionCount$.subscribe((count) => {
        expect(count).toEqual(4);
        done();
      });
    });
  });

  describe('uncountedMatches$', () => {
    it('should emit the correct value', (done) => {
      const matches = [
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
          selected: false,
          imgDataURL: 'img-data-url',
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
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: false,
          selected: false,
          imgDataURL: 'img-data-url',
        },
      ] as MatchExtended[];

      autocountFacade.uncountedMatches$ = of(matches);

      createComponent();

      component.uncountedMatches$.subscribe((uncountedMatches) => {
        expect(uncountedMatches).toEqual(matches);
        done();
      });
    });
  });

  describe('selectAll', () => {
    it('should select all matches based on the state', () => {
      createComponent();
      jest.spyOn(component.autoDrawComponent, 'selectAll');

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
      const closedSpy = jest.spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should delete the selected matches', () => {
      const afterClosedS = new BehaviorSubject<boolean>(false);
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: afterClosedS });

      createComponent().deleteSelectedMatches();

      expect(autocountFacade.deleteSelectedMatches).not.toHaveBeenCalled();
      afterClosedS.next(true);
      expect(autocountFacade.deleteSelectedMatches).toHaveBeenCalled();
    });
  });

  describe('onEditSearch', () => {
    it('should emit editSearch', () => {
      createComponent();

      component.onEditSearch();

      expect(autocountFacade.editSearch).toHaveBeenCalled();
    });
  });

  describe('deleteSelectedMatches', () => {
    it('should delete selected matches, if delete is confirmed in dialog', () => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      createComponent().deleteSelectedMatches();
      expect(autocountFacade.deleteSelectedMatches).toHaveBeenCalled();
    });

    it('should NOT delete selected matches, if delete is NOT confirmed in dialog', () => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      createComponent().deleteSelectedMatches();
      expect(autocountFacade.deleteSelectedMatches).not.toHaveBeenCalled();
    });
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
      jest.spyOn(component, 'selectAll');
      const input = getInput();
      input.checked = true;

      input.click(); // uncheck

      expect((component.selectAll as jest.Mock).mock.lastCall[0]).toBeFalse();
    });

    it('checking should select all', async () => {
      createComponent();
      jest.spyOn(component, 'selectAll');
      const input = getInput();
      input.checked = false;

      await fixture.whenStable();

      input.click(); // check

      expect((component.selectAll as jest.Mock).mock.lastCall[0]).toBeTrue();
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

    it('should emit defineSecondarySearchArea and close modal window', async () => {
      const match = matches[0];
      autocountFacade.selectedSearchId$ = of(searchResult.searchId);

      createComponent();

      const closedSpy = jest.spyOn(component.close, 'emit');
      const defineSecondarySearchAreaSpy = jest.spyOn(component.defineSecondarySearchArea, 'emit');

      component.init(searchResult.searchId);
      await component.onDefineSecondarySearchArea(match);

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
});
