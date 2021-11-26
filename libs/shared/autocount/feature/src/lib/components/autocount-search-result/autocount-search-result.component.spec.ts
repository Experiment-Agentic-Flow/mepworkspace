import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutoCountSearchResultComponent } from './autocount-search-result.component';


describe('AutoCountSearchResultComponent', () => {
  let component: AutoCountSearchResultComponent;
  let fixture: ComponentFixture<AutoCountSearchResultComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutoCountSearchResultComponent, MockComponent(AutocountResultMatchesComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClose', () => {
    it('should emit close', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.onClose();

      expect(closedSpy).toHaveBeenCalled();
    });
  });

  describe('init', () => {
    let searchResult: SearchResult;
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
        startDate: '08.11.2021',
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
            confidence: 1.0,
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
            confidence: 0.84,
            orientation: 10,
            height: 10,
            width: 10,
            counted: true,
            selected: true,
            imgDataURL: '',
          },
        ],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
      };
    });

    it('should set selected search result', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });
      expect(emits[0]).toEqual(searchResult);
    });

    it('should set filtered matches as empty if no searchResults are returned', () => {
      autocountFacade.activeDrawingSearches$ = of([]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });
      expect(emits[0]).toEqual(undefined);

      expect(component.filteredMatches).toEqual([]);
    });

    it('should set sort all search result matches by confidence', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });

      expect(component.filteredMatches[0].confidence).toEqual(1.0);
      expect(component.filteredMatches[1].confidence).toEqual(0.95);
      expect(component.filteredMatches[2].confidence).toEqual(0.84);
      expect(component.filteredMatches[3].confidence).toEqual(0.8);
      expect(emits[0]).toEqual(searchResult);
    });

    it('should set match.selected for all matches', () => {
      autocountFacade.activeDrawingSearches$ = of([searchResult]);
      fixture = TestBed.createComponent(AutoCountSearchResultComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.init(searchResult.searchId);

      const emits = [];
      component.searchResult$.subscribe((item) => {
        emits.push(item);
      });

      component.filteredMatches.forEach((match) => {
        expect(match.selected).toBeTruthy();
      });
      expect(emits[0]).toEqual(searchResult);
    });
  });

  describe('isValidDate', () => {
    it('should be a valid date', () => {
      const searchResult = {
        startDate: '08.11.2021',
      } as SearchResult;

      expect(component.isValidDate(searchResult.startDate)).toEqual(true);
    });

    [null, undefined, '', '_test_'].forEach((value) =>
      it('should be an invalid date', () => {
        expect(component.isValidDate(value)).toBeFalsy();
      })
    );
  });
});
