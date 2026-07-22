import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Annotation, AnnotationGroup, WorkspaceAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { RepeatSearchTarget, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PatternUtils } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DxScrollViewTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';
import { AutocountRepeatSearchComponent } from './autocount-repeat-search.component';

describe('AutocountRepeatSearchComponent', () => {
  let component: AutocountRepeatSearchComponent;
  let fixture: ComponentFixture<AutocountRepeatSearchComponent>;
  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  let searchResultService: SearchResultService;
  let patternUtils: PatternUtils;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeDrawingSearches$ = EMPTY;

    stateService = MockService(StateService);
    stateService.activeDrawing$ = EMPTY;
    stateService.allActiveDrawings$ = EMPTY;
    stateService.selectedEstimateId$ = EMPTY;
    stateService.getWorkspacesByEstimateId = () => of([] as AnnotationGroup[]);
    spyOnAllFunctions(stateService);

    searchResultService = MockService(SearchResultService);
    spyOnAllFunctions(searchResultService);

    patternUtils = MockService(PatternUtils);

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
      declarations: [AutocountRepeatSearchComponent, DxScrollViewTestDoubleComponent],
      providers: [
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: SearchResultService,
          useValue: searchResultService,
        },
        {
          provide: PatternUtils,
          useValue: patternUtils,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    createComponent();
  });

  function createComponent() {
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

      createComponent();

      expect(component.searchResults$).toBeObservable(
        hot('-a|', { a: searchResults.filter((s) => s.isDone && s.isRepeatable) })
      );
    });

    it('should filter drawings and exclude actual drawing', () => {
      const actualDrawing: Drawing = { id: 'drawingId1', isDigitalDrawing: true, pngPath: 'pngPath_1' } as Drawing;
      const drawings: Drawing[] = [
        actualDrawing,
        { id: 'drawingId2', isDigitalDrawing: false, pngPath: 'pngPath:2' } as Drawing,
        { id: 'drawingId3', isDigitalDrawing: true, pngPath: 'pngPath:3' } as Drawing,
      ];

      stateService.activeDrawing$ = of(actualDrawing);
      stateService.allActiveDrawings$ = hot('-a|', { a: drawings });

      createComponent();

      expect(component.allActiveDrawings$).toBeObservable(
        hot('-a|', { a: drawings.filter((d) => d.isDigitalDrawing && d.pngPath && d.id !== actualDrawing.id) })
      );
    });

    it('should not emit value when activeDrawing is undefined', () => {
      const drawings: Drawing[] = [
        { id: 'drawingId1', isDigitalDrawing: false, pngPath: 'pngPath:1' } as Drawing,
        { id: 'drawingId2', isDigitalDrawing: true, pngPath: 'pngPath:2' } as Drawing,
      ];

      stateService.activeDrawing$ = of(undefined);
      stateService.allActiveDrawings$ = hot('-a|', { a: drawings });

      createComponent();

      expect(component.allActiveDrawings$).toBeObservable(hot('--|'));
    });

    it('should get workspaces by estimate Id', () => {
      const estimateId = 'estimateId1';

      stateService.selectedEstimateId$ = of(estimateId);

      const group1 = {
        id: 'id1',
        estimateId,
        annotations: [{ groupType: 'polygonWorkspace' } as Annotation],
      } as AnnotationGroup;

      const group2 = {
        id: 'id2',
        estimateId,
        annotations: [{ groupType: 'rectangleWorkspace' } as Annotation],
      } as AnnotationGroup;

      jest.spyOn(stateService, 'getWorkspacesByEstimateId').mockReturnValue(of([group1, group2]));

      createComponent();

      expect(component.allWorkspaces).toEqual([group1.annotations[0], group2.annotations[0]]);
    });

    it('should not load workspaces when the selected estimate id is missing', () => {
      stateService.selectedEstimateId$ = of(undefined);

      createComponent();

      expect(stateService.getWorkspacesByEstimateId).not.toHaveBeenCalled();
      expect(component.allWorkspaces).toEqual([]);
    });
  });

  describe('onCancel', () => {
    it('should emit close', () => {
      const cancelSpy = jest.spyOn(component.close, 'emit');

      component.onCancel();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected items for searches and drawings', () => {
      component.selectedSearches = new Set(['searchId1', 'searchId2']);
      component.repeatTargets = [
        { pngPath: 'pngPath1', svgPath: 'svgPath1', workspace: { id: 'workspace1' } as WorkspaceAnnotation },
        { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ];

      component.onCancel();

      expect([...component.selectedSearches]).toEqual([]);
      expect(component.repeatTargets).toEqual([]);
    });
  });

  describe('onSearch', () => {
    it('should repeat selected searches on multiple drawings - no workspaces', async () => {
      const searchIds = ['searchId1', 'searchId2'];

      component.selectedSearches = new Set(searchIds);
      component.repeatTargets = [{ pngPath: 'path1' }, { pngPath: 'path2' }];

      jest
        .spyOn(patternUtils, 'buildRequestTargetData')
        .mockReturnValue(Promise.resolve([{ fileUrl: 'path1' }, { fileUrl: 'path2' }]));
      jest.spyOn(component.close, 'emit');

      await component.onSearch();

      expect(autocountFacade.repeatSearches).toHaveBeenCalledWith(searchIds, [
        { fileUrl: 'path1' },
        { fileUrl: 'path2' },
      ]);

      expect([...component.selectedSearches]).toEqual([]);
      expect(component.repeatTargets).toEqual([]);
    });

    it('should repeat selected searches on multiple drawings - with workspaces', async () => {
      const searchIds = ['searchId1', 'searchId2'];

      component.selectedSearches = new Set(searchIds);
      component.repeatTargets = [
        {
          pngPath: 'pngPath1',
          svgPath: 'svgPath1',
          workspace: { id: 'workspace1', label: 'label1' } as WorkspaceAnnotation,
        },
        {
          pngPath: 'pngPath2',
          svgPath: 'svgPath2',
          workspace: { id: 'workspace2', label: 'label2' } as WorkspaceAnnotation,
        },
      ];

      const repeatSearchTargets: RepeatSearchTarget[] = [
        {
          fileUrl: 'path1',
          workspaceLabel: 'label1',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
        {
          fileUrl: 'path2',
          workspaceLabel: 'label2',
          subRegionPoints: [
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
            { x: 2, y: 3 },
          ],
        },
      ];

      jest.spyOn(patternUtils, 'buildRequestTargetData').mockReturnValue(Promise.resolve(repeatSearchTargets));
      jest.spyOn(component.close, 'emit');

      await component.onSearch();

      expect(autocountFacade.repeatSearches).toHaveBeenCalledWith(searchIds, repeatSearchTargets);

      expect([...component.selectedSearches]).toEqual([]);
      expect(component.repeatTargets).toEqual([]);
    });

    it('should emit close', async () => {
      const searchIds = ['searchId1', 'searchId2'];

      component.selectedSearches = new Set(searchIds);
      component.repeatTargets = [
        { pngPath: 'pngPath1', svgPath: 'svgPath1', workspace: { id: 'workspace1' } as WorkspaceAnnotation },
        { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ];

      const cancelSpy = jest.spyOn(component.close, 'emit');

      await component.onSearch();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should reset selected searches and drawings', () => {
      const searchIds = ['searchId1', 'searchId2'];

      component.selectedSearches = new Set(searchIds);
      component.repeatTargets = [
        { pngPath: 'pngPath1', svgPath: 'svgPath1', workspace: { id: 'workspace1' } as WorkspaceAnnotation },
        { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ];

      component.onCancel();

      expect([...component.selectedSearches]).toEqual([]);
      expect(component.repeatTargets).toEqual([]);
    });
  });

  describe('getSearchTitle()', () => {
    it('should call SearchResultService to get title of search result', () => {
      component.getSearchTitle({} as SearchResult);
      expect(searchResultService.getSearchTitle).toHaveBeenCalledWith({} as any);
    });
  });

  describe('onSearchResultItemClicked()', () => {
    it('should add searchId into selectedSearches collection', () => {
      component.onSearchResultItemClicked({ searchId: 'searchId' } as SearchResult);

      expect(component.selectedSearches.size).toEqual(1);
      expect([...component.selectedSearches.values()]).toEqual(['searchId']);
    });

    it('should remove searchId from the selectedSearches collection if it is added', () => {
      component.selectedSearches = new Set(['searchId_1', 'searchId_2']);

      component.onSearchResultItemClicked({ searchId: 'searchId_1' } as SearchResult);

      expect(component.selectedSearches.size).toEqual(1);
      expect([...component.selectedSearches.values()]).toEqual(['searchId_2']);
    });
  });

  describe('onRepeatTargetItemClicked()', () => {
    it('should add drawing into repeatTargets collection', () => {
      component.onRepeatTargetItemClicked({ pngPath: 'pngPath', imagePath: 'svgPath' } as Drawing);

      expect(component.repeatTargets.length).toEqual(1);
      expect(component.repeatTargets).toEqual([{ pngPath: 'pngPath', svgPath: 'svgPath', workspace: undefined }]);
    });

    it('should add drawing and workspace into repeatTargets collection', () => {
      component.onRepeatTargetItemClicked(
        { pngPath: 'pngPath', imagePath: 'svgPath' } as Drawing,
        { id: 'workspace2' } as WorkspaceAnnotation
      );

      expect(component.repeatTargets.length).toEqual(1);
      expect(component.repeatTargets).toEqual([
        { pngPath: 'pngPath', svgPath: 'svgPath', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ]);
    });

    it('should remove drawing and workspace from the repeatTargets collection if it is added', () => {
      component.repeatTargets = [
        { pngPath: 'pngPath1', svgPath: 'svgPath1', workspace: { id: 'workspace1' } as WorkspaceAnnotation },
        { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ];

      component.onRepeatTargetItemClicked(
        { pngPath: 'pngPath1', imagePath: 'svgPath1' } as Drawing,
        { id: 'workspace1' } as WorkspaceAnnotation
      );

      expect(component.repeatTargets.length).toEqual(1);
      expect(component.repeatTargets).toEqual([
        { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: { id: 'workspace2' } as WorkspaceAnnotation },
      ]);
    });
  });

  describe('checkTargetAlreadySelected()', () => {
    [true, false].forEach((contains) =>
      it(`should return ${contains} if repeatTargets collection ${
        contains ? 'contains' : 'does not contain'
      } selected target`, () => {
        const workspace1 = { id: 'workspace1' } as WorkspaceAnnotation;
        const workspace2 = { id: 'workspace2' } as WorkspaceAnnotation;
        component.repeatTargets = [{ pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: workspace1 }];

        if (contains) {
          component.repeatTargets = [
            { pngPath: 'pngPath1', svgPath: 'svgPath1', workspace: workspace1 },
            { pngPath: 'pngPath2', svgPath: 'svgPath2', workspace: workspace2 },
          ];
        }

        const result = component.checkTargetAlreadySelected('pngPath1', workspace1);

        expect(result).toEqual(contains);
      })
    );
  });
});
