import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ToggleButtonComponent } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SearchResult } from 'libs/shared/estimating/autocount/model/src/lib/search-result.model';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of } from 'rxjs';
import { SearchResultService } from '../../application-services/search-result.service';
import { AutocountDrawComponent } from '../autocount-draw/autocount-draw.component';
import { AutoCountEditableCategoryComponent } from '../autocount-editable-category/autocount-editable-category.component';
import { AutoCountEditableNameComponent } from '../autocount-editable-name/autocount-editable-name.component';
import { AutocountReviewOnDrawingBottomPanelComponent } from './autocount-review-on-drawing-bottom-panel.component';

describe('AutocountReviewOnDrawingBottomPanelComponent', () => {
  let component: AutocountReviewOnDrawingBottomPanelComponent;
  let fixture: ComponentFixture<AutocountReviewOnDrawingBottomPanelComponent>;
  let searchResultService: SearchResultService;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext$: EMPTY,
      get activeContext() {
        return signal({ type: AutocountContextType.ReviewingOnDrawing } as AutocountContext);
      },
      selectedSearch: signal(undefined),
      remainingSelectionCount$: EMPTY,
    });
    spyOnAllFunctions(autocountFacade);

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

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
        AutocountReviewOnDrawingBottomPanelComponent,
        MockComponent(AutoCountEditableCategoryComponent),
        MockComponent(AutoCountEditableNameComponent),
        MockComponent(AutocountDrawComponent),
        MockComponent(ToggleButtonComponent),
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
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    // making sure we don't reuse values from a previous test
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutocountReviewOnDrawingBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create the component', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('addingMissedSymbols$ should emit true when activeContext is AddingMissedSymbols', async () => {
    const activeContext$ = new BehaviorSubject<AutocountContext>({
      type: AutocountContextType.AddingMissedSymbols,
      radius: 50,
    });
    autocountFacade.activeContext$ = activeContext$;

    createComponent();
    expect(await firstValueFrom(component.addingMissedSymbols$)).toBe(true);

    activeContext$.next({ type: AutocountContextType.ReviewingOnDrawing });
    expect(await firstValueFrom(component.addingMissedSymbols$)).toBe(false);
  });

  describe('init', () => {
    it('primary search - happy', () => {
      autocountFacade.selectedSearch = signal({ searchId: 'expectedSearchId' } as SearchResult);
      autocountFacade.remainingSelectionCount$ = of(150);

      createComponent();

      component.init('searchId', undefined, 90);
      fixture.detectChanges();

      expect(component.primarySearchId).toEqual('searchId');
      expect(component.subSearchId).toBeUndefined();
      expect(component.drawingRotation).toEqual(90);
      expect(component.selectedSearch()).toEqual({ searchId: 'expectedSearchId' } as SearchResult);
      expect(component.remainingSelectionCount).toEqual(150);
    });

    it('secondary search - happy', () => {
      autocountFacade.selectedSearch = signal({ searchId: 'expectedSearchId' } as SearchResult);
      autocountFacade.remainingSelectionCount$ = of(150);

      createComponent();

      component.init('searchId', 'subSearchId', 90);
      fixture.detectChanges();

      expect(component.primarySearchId).toEqual('searchId');
      expect(component.subSearchId).toEqual('subSearchId');
      expect(component.drawingRotation).toEqual(90);
      expect(component.selectedSearch()).toEqual({ searchId: 'expectedSearchId' } as SearchResult);
      expect(component.remainingSelectionCount).toEqual(150);
    });
  });

  describe('onClose', () => {
    it('should call closeContext on autocountFacade', () => {
      createComponent();

      component.onClose();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });

  describe('onToggleAddingMissedSymbols', () => {
    [
      {
        eventValue: false,
        contextType: AutocountContextType.AddingMissedSymbols,
      },
      {
        eventValue: true,
        contextType: AutocountContextType.ReviewingOnDrawing,
      },
    ].forEach(({ eventValue, contextType }) => {
      it(`should toggle adding missed symbols if toggle event value is ${eventValue} and active context type is ${contextType}`, () => {
        jest.spyOn(autocountFacade, 'activeContext').mockReturnValue({ type: contextType } as AutocountContext);

        createComponent();

        component.onToggleAddingMissedSymbols({ value: eventValue });

        expect(autocountFacade.toggleAddingMissedSymbols).toHaveBeenCalled();
      });
    });

    [
      {
        eventValue: true,
        contextType: AutocountContextType.AddingMissedSymbols,
      },
      {
        eventValue: false,
        contextType: AutocountContextType.ReviewingOnDrawing,
      },
    ].forEach(({ eventValue, contextType }) => {
      it(`should NOT toggle adding missed symbols if toggle event value is ${eventValue} and active context type is ${contextType}`, () => {
        jest.spyOn(autocountFacade, 'activeContext').mockReturnValue({ type: contextType } as AutocountContext);

        createComponent();

        component.onToggleAddingMissedSymbols({ value: eventValue });

        expect(autocountFacade.toggleAddingMissedSymbols).not.toHaveBeenCalled();
      });
    });
  });

  describe('onReviewInGrid', () => {
    it('should call reviewInGrid from autocountFacade', () => {
      createComponent();

      component.onReviewInGrid();

      expect(autocountFacade.reviewInGrid).toHaveBeenCalled();
    });
  });

  describe('getSearchTitle', () => {
    it('should get title of search result', () => {
      createComponent();

      component.getSearchTitle({ name: 'expectedTitle' } as SearchResult);

      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({ name: 'expectedTitle' } as SearchResult);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call closeContext on autoCountFacade', () => {
      createComponent();

      component.ngOnDestroy();

      expect(autocountFacade.closeContext).toHaveBeenCalled();
    });
  });
});
