import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxListTestDoubleComponent, DxTemplateTestDoubleDirective } from '@hcworkspace/devextreme-test-doubles';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AutocountRepeatSearchComponent } from './autocount-repeat-search.component';
import { hot } from 'jasmine-marbles';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

describe('AutocountRepeatSearchComponent', () => {
  let component: AutocountRepeatSearchComponent;
  let fixture: ComponentFixture<AutocountRepeatSearchComponent>;
  let autocountFacade: AutocountFacade;
  let stateService: StateService;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = NEVER;

    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;
    stateService.allDrawings$ = NEVER;

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutocountRepeatSearchComponent, DxListTestDoubleComponent, DxTemplateTestDoubleDirective],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    initComponent();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AutocountRepeatSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('init', () => {
    it('should filter search results', () => {
      const searchResults: SearchResult[] = [
        { isDone: true, isRepeatable: true } as SearchResult,
        { isDone: false, isRepeatable: false } as SearchResult,
      ];

      autocountFacade.activeDrawingSearches$ = hot('-a|', { a: searchResults });

      initComponent();

      expect(component.searchResults$).toBeObservable(
        hot('-a|', { a: searchResults.filter((s) => s.isDone && s.isRepeatable) })
      );
    });

    it('should filter drawings and exclude actual drawing', () => {
      const actualDrawing: Drawing = { id: 'drawingId1', isDigitalDrawing: true } as Drawing;
      const drawings: Drawing[] = [
        actualDrawing,
        { id: 'drawingId2', isDigitalDrawing: false } as Drawing,
        { id: 'drawingId3', isDigitalDrawing: true } as Drawing,
      ];

      stateService.activeDrawing$ = of(actualDrawing);
      stateService.allDrawings$ = hot('-a|', { a: drawings });

      initComponent();

      expect(component.allDrawings$).toBeObservable(
        hot('-a|', { a: drawings.filter((d) => d.isDigitalDrawing && d.id !== actualDrawing.id) })
      );
    });
  });

  describe('onCancel', () => {
    it('should emit close', () => {
      const cancelSpy = spyOn(component.close, 'emit');

      component.onCancel();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected items for searches and drawings', () => {
      component.searchesList.selectedItemKeys = ['searchId1', 'searchId2'];
      component.drawingsList.selectedItemKeys = ['drawingsId1', 'drawingId2'];

      component.onCancel();

      expect(component.searchesList.selectedItemKeys).toEqual([]);
      expect(component.drawingsList.selectedItemKeys).toEqual([]);
    });
  });

  describe('onSearch', () => {
    it('should repeat selected searches on multiple drawings', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.searchesList.selectedItemKeys = [...searchIds];
      component.drawingsList.selectedItemKeys = [...targets];

      spyOn(component.close, 'emit');

      component.onSearch();

      expect(autocountFacade.repeatSearches).toHaveBeenCalledWith(searchIds, [
        { fileUrl: 'fileUrl1' },
        { fileUrl: 'fileUrl2' },
      ]);
      expect(component.searchesList.selectedItemKeys).toEqual([]);
      expect(component.drawingsList.selectedItemKeys).toEqual([]);
    });

    it('should emit close', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.searchesList.selectedItemKeys = searchIds;
      component.drawingsList.selectedItemKeys = targets;

      const cancelSpy = spyOn(component.close, 'emit');

      component.onSearch();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected searches and drawings', () => {
      const searchIds = ['searchId1', 'searchId2'];
      const targets = ['fileUrl1', 'fileUrl2'];

      component.searchesList.selectedItemKeys = searchIds;
      component.drawingsList.selectedItemKeys = targets;

      component.onCancel();

      expect(component.searchesList.selectedItemKeys).toEqual([]);
      expect(component.drawingsList.selectedItemKeys).toEqual([]);
    });
  });
});
