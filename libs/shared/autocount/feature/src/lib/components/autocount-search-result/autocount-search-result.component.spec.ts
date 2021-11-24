import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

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
      declarations: [AutoCountSearchResultComponent],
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
      expect(component.searchMatches.name).toEqual(searchResult.name);
      expect(component.searchMatches.confidence).toEqual(searchResult.confidence);
      expect(component.searchMatches.matches).toEqual(searchResult.matches);
      expect(component.searchMatches.ignoreCounted).toBeTruthy();
      expect(component.remainingSelectionCount).toEqual(searchResult.matches.length);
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
