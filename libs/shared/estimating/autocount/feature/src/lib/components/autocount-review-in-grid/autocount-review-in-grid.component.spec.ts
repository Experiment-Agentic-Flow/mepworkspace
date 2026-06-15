import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Match, MatchExtended, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AutocountResultMatchesComponent } from '../autocount-result-matches/autocount-result-matches.component';
import { AutocountReviewPanelComponent } from '../autocount-review-panel/autocount-review-panel.component';
import { AutoCountReviewInGridComponent } from './autocount-review-in-grid.component';

describe('AutoCountReviewInGridComponent', () => {
  let component: AutoCountReviewInGridComponent;
  let fixture: ComponentFixture<AutoCountReviewInGridComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade, {
      uncountedMatches$: EMPTY,
      areAllUncountedMatchesSelected$: EMPTY,
      isAnyUncountedMatchSelected$: EMPTY,
      remainingSelectionCount$: EMPTY,
      selectedSearchId: signal(undefined),
      selectedSearch: signal(undefined),
    });
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AutoCountReviewInGridComponent,
        MockComponent(AutocountResultMatchesComponent),
        MockComponent(AutocountReviewPanelComponent),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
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

  describe('isAutomatedSearch', () => {
    it('should be true when selected search is automated', () => {
      autocountFacade.selectedSearch = signal({ isAutomated: true } as SearchResult);

      createComponent();

      expect(component.isAutomatedSearch()).toBeTrue();
    });

    it('should be false when selected search is not automated', () => {
      autocountFacade.selectedSearch = signal({ isAutomated: false } as SearchResult);

      createComponent();

      expect(component.isAutomatedSearch()).toBeFalse();
    });

    it('should be false when selected search is undefined', () => {
      autocountFacade.selectedSearch = signal(undefined);

      createComponent();

      expect(component.isAutomatedSearch()).toBeFalse();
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

  describe('uncountedMatches', () => {
    it('should reflect the current uncounted matches', () => {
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

      expect(component.uncountedMatches()).toEqual(matches);
    });
  });

  describe('onReviewOnDrawing', () => {
    it('should call reviewOnDrawing on the facade', () => {
      createComponent();

      component.onReviewOnDrawing();

      expect(autocountFacade.reviewOnDrawing).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete without errors', () => {
      // Arrange
      createComponent();

      // Act & Assert
      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });

  describe('onClose', () => {
    it('should emit close', () => {
      createComponent();
      jest.spyOn(component.close, 'emit');

      component.onClose();

      expect(component.close.emit).toHaveBeenCalled();
    });
  });

  describe('onDefineSecondarySearchArea', () => {
    it('should emit defineSecondarySearchArea with match data and emit close', () => {
      const match: Match = {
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
      };
      autocountFacade.selectedSearchId = signal('_searchId_');

      createComponent();

      jest.spyOn(component.close, 'emit');
      jest.spyOn(component.defineSecondarySearchArea, 'emit');

      component.onDefineSecondarySearchArea(match);

      expect(component.defineSecondarySearchArea.emit).toHaveBeenCalledWith({
        centerX: match.centerX,
        centerY: match.centerY,
        height: match.height,
        searchId: '_searchId_',
        width: match.width,
        orientation: match.orientation,
      });
      expect(component.close.emit).toHaveBeenCalled();
    });
  });
});
