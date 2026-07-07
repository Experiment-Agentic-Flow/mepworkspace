import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSearchArea,
  PatternSymbolCategory,
  RepeatSearchOptions,
  RepeatSearchSource,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import {
  DxoTooltipTestDoubleComponent,
  DxPopupTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import {
  ProviderScope,
  TRANSLOCO_SCOPE,
  TranslocoConfig,
  TranslocoService,
  TranslocoTestingModule,
} from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';
import { AutoCountSearchPopupComponent } from './autocount-search-popup.component';

describe('AutocountSearchPopupComponent', () => {
  let component: AutoCountSearchPopupComponent;
  let fixture: ComponentFixture<AutoCountSearchPopupComponent>;

  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let translocoService: TranslocoService;
  const dataUrls = ['__test__'];
  const scopes = [];

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.isTranslationLoaded$ = of(false);

    autocountImageService = MockService(AutocountImageService);
    jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(dataUrls));

    translocoService = MockService(TranslocoService, {
      config: {
        reRenderOnLangChange: false,
      } as TranslocoConfig,
      langChanges$: EMPTY,
    });
    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('autoCount.search'));
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => `${key}` as any);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        NgSelectModule,
        FormsModule,
      ],
      declarations: [
        DxPopupTestDoubleComponent,
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        AutoCountSearchPopupComponent,
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TranslocoService, useValue: translocoService },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: AutocountImageService,
          useValue: autocountImageService,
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
    fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should setTranslationLoaded if selectTranslate emits', () => {
      const selectTranslateSubject = new Subject<any>();
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(selectTranslateSubject);

      expect(autocountFacade.setTranslationLoaded).not.toHaveBeenCalled();
      createComponent();

      selectTranslateSubject.next('autoCount.search');
      expect(autocountFacade.setTranslationLoaded).toHaveBeenCalledWith(true);
    });

    it('should lazily load translations for the current feature scope', () => {
      const expectedScope = { scope: featureScopeName };
      let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
      translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

      const selectTranslateSpy = jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(''));

      createComponent();

      expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
    });

    it('should call translation if translation is loaded', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);

      createComponent();

      expect(translocoService.translate).toHaveBeenCalledTimes(3);
    });

    it('should not call translation if translation is not loaded', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(false);

      createComponent();

      expect(translocoService.translate).not.toHaveBeenCalled();
    });

    it('should select default rotation', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);

      createComponent();

      expect(component.selectedRotation).not.toBeNull();
      expect(component.selectedRotation.value).toEqual('original');
    });
  });

  describe('init()', () => {
    it('should call getDataUrls', () => {
      createComponent();

      component.init('', {} as PatternSearchArea, 0);

      expect(autocountImageService.getCroppedImageDataURLs).toHaveBeenCalled();
    });

    it('should set image data url', async () => {
      createComponent();

      await component.init('', {} as PatternSearchArea, 0);

      expect(component.imgDataURL).toEqual(dataUrls[0]);
    });

    it('should set searchInWorkspace = "true" if the search area has the points of workspace', () => {
      createComponent();

      component.init('', { points: [{ x: 1, y: 2 }] } as PatternSearchArea, 0);

      expect(component.searchInWorkspace).toBeTruthy();
    });

    it('should set searchInWorkspace = "false" if the search area has not the points of workspace', () => {
      createComponent();

      component.init('', {} as PatternSearchArea, 0);

      expect(component.searchInWorkspace).toBeFalsy();
    });

    describe('is not secondary search', () => {
      it('should set showSearchInWorkspace = "true" if the search area has the points of workspace', () => {
        createComponent();

        component.init('', { points: [{ x: 1, y: 2 }] } as PatternSearchArea, 0);

        expect(component.showSearchInWorkspace).toBeTruthy();
      });

      it('should set showSearchInWorkspace = "false" if the search area has not the points of workspace', () => {
        createComponent();

        component.init('', {} as PatternSearchArea, 0);

        expect(component.showSearchInWorkspace).toBeFalsy();
      });
    });

    describe('is secondary search', () => {
      it('should set showSearchInWorkspace = "false"', () => {
        createComponent();

        component.init('', { secondarySearchArea: {} } as PatternSearchArea, 0);

        expect(component.showSearchInWorkspace).toBeFalsy();
      });
    });

    describe('edit search', () => {
      const searchResult: SearchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAutomated: false,
        isAutoScheduleDetection: false,
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [0],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        centerX: 0,
        centerY: 0,
        category: PatternSymbolCategory.SwitchesAndSensors,
        layerId: '',
      };

      beforeEach(() => {
        const autoCountFacadeStub = TestBed.inject(AutocountFacade);
        autoCountFacadeStub.isTranslationLoaded$ = of(true);

        fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
        component = fixture.componentInstance;
      });

      it('should set values from search result', () => {
        searchResult.rotations = [0];
        component.init('', {} as PatternSearchArea, 0, searchResult);

        expect(component.isEditSearch).toEqual(true);
        expect(component.searchId).toEqual(searchResult.searchId);
        expect(component.searchName).toEqual(searchResult.name);
        expect(component.rotations).toEqual(searchResult.rotations);
        expect(component.selectedConfidence).toEqual(searchResult.confidence * 100);
        expect(component.selectedRotation.value).toEqual('original');
      });

      it('should set selected rotation on 90', () => {
        searchResult.rotations = [0, 90, 180, 270];
        component.init('', {} as PatternSearchArea, 0, searchResult);

        expect(component.isEditSearch).toEqual(true);
        expect(component.selectedRotation.value).toEqual('90');
      });

      it('should set selected rotation on custom', () => {
        searchResult.rotations = [0, 50, 150, 200];
        component.init('', {} as PatternSearchArea, 0, searchResult);

        expect(component.isEditSearch).toEqual(true);
        expect(component.selectedRotation.value).toEqual('custom');
        expect(component.customRotationStart).toEqual(0);
        expect(component.customRotationEnd).toEqual(200);
        expect(component.customRotationInterval).toEqual(50);
      });
    });
  });

  describe('isSecondary()', () => {
    it('should return true if area has secondary area', () => {
      createComponent();

      component.init(
        '',
        {
          secondarySearchArea: {
            searchId: 'parent-search-id',
          },
        } as PatternSearchArea,
        0
      );

      expect(component.isSecondary()).toBe(true);
    });

    it('should return false if area does NOT have secondary area', () => {
      createComponent();

      component.init(
        '',
        {
          secondarySearchArea: undefined,
        } as PatternSearchArea,
        0
      );

      expect(component.isSecondary()).toBe(false);
    });
  });

  describe('createSearch()', () => {
    it('should reset search data after creating search', () => {
      createComponent();

      component.init(
        '',
        {
          secondarySearchArea: { searchId: 'parent-search-id' },
        } as PatternSearchArea,
        0
      );

      component.createSearch();

      expect(component.autoSelectNameInput).toEqual(false);
      expect(component.searchName).toEqual('');
      expect(component.imgDataURL).toEqual('');
    });

    it('should create primary pattern search', () => {
      createComponent();

      component.searchName = 'My Fixture';
      component.selectedConfidence = 65;

      component.init(
        'test-url',
        {
          patternHeight: 4,
          patternWidth: 5,
          patternX: 6,
          patternY: 7,
        },
        0
      );
      component.createSearch();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith(
        {
          searchId: undefined,
          x: 6,
          y: 7,
          width: 5,
          height: 4,
          confidence: 0.65,
          rotations: [0],
          url: 'test-url',
          name: 'My Fixture',
          points: undefined,
          delta: 50,
        },
        false
      );
    });

    it('should create primary pattern search including the points of workspace', () => {
      createComponent();

      component.searchName = 'My Fixture';
      component.selectedConfidence = 65;

      const workspacePoint = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
      ];

      component.init(
        'test-url',
        {
          patternHeight: 4,
          patternWidth: 5,
          patternX: 6,
          patternY: 7,
          points: workspacePoint,
        },
        0
      );
      component.createSearch();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith(
        {
          searchId: undefined,
          x: 6,
          y: 7,
          width: 5,
          height: 4,
          confidence: 0.65,
          rotations: [0],
          url: 'test-url',
          name: 'My Fixture',
          points: workspacePoint,
          delta: 50,
        },
        false
      );
    });

    it('should create pattern search with isV2 set to false', () => {
      createComponent();

      component.init(
        'test-url',
        {
          patternHeight: 4,
          patternWidth: 5,
          patternX: 6,
          patternY: 7,
        },
        0
      );

      component.createSearch();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith(expect.any(Object), false);
    });

    [
      { height: 15, width: 20, expectedDelta: 50 },
      { height: 55, width: 20, expectedDelta: 55 },
      { height: 15, width: 60, expectedDelta: 60 },
    ].forEach((testDouble) =>
      it('should create secondary pattern search and set delta correctly', () => {
        createComponent();

        component.searchName = 'My Fixture';
        component.selectedConfidence = 65;

        component.init(
          'test-url',
          {
            patternHeight: 4,
            patternWidth: 5,
            patternX: 6,
            patternY: 7,
            secondarySearchArea: {
              searchId: 'parent-search-id',
              centerX: 8,
              centerY: 9,
              height: testDouble.height,
              width: testDouble.width,
              orientation: 0,
            },
          },
          0
        );
        component.createSearch();

        expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith(
          {
            searchId: 'parent-search-id',
            x: 6,
            y: 7,
            width: 5,
            height: 4,
            confidence: 0.65,
            rotations: [0],
            url: 'test-url',
            name: 'My Fixture',
            points: undefined,
            delta: testDouble.expectedDelta,
          },
          false
        );
      })
    );

    it('should reset image data url', () => {
      createComponent();

      component.init('', {} as PatternSearchArea, 0);
      component.imgDataURL = '_Test_Image_URL_';

      component.createSearch();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      createComponent();

      component.init('', {} as PatternSearchArea, 0);
      component.searchName = 'My Fixture';

      component.createSearch();

      expect(component.searchName).toEqual('');
    });
  });

  describe('rerunSearch()', () => {
    it('should rerun the search being edited', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);

      createComponent();

      const searchResult: SearchResult = {
        searchId: '_searchId_',
        userId: '_userId_',
        url: '_url_',
        name: '_name_',
        workspaceName: '_workspaceName_',
        isAutomated: false,
        isAutoScheduleDetection: false,
        isAbandoned: false,
        isDone: true,
        isRepeatable: true,
        startDate: '11/02/2021 07:20',
        confidence: 0.8,
        delta: 1,
        height: 1,
        width: 1,
        matches: [],
        rotations: [0],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        centerX: 0,
        centerY: 0,
        category: PatternSymbolCategory.SwitchesAndSensors,
        layerId: '',
      };

      component.init(
        '_url_',
        { patternHeight: 4, patternWidth: 5, patternX: 6, patternY: 7 } as PatternSearchArea,
        0,
        searchResult
      );
      component.searchName = '_newName_';
      component.selectedConfidence = 65;
      component.rotations = [0, 50, 100];

      component.rerunSearch();
      const options: RepeatSearchOptions = {
        minimumConfidence: 65 / 100,
        rotations: [0, 50, 100],
        useExistingSubRegion: true,
      };
      const repeatSearchSource: RepeatSearchSource = {
        searchId: '_searchId_',
        name: '_newName_',
      };

      expect(autocountFacade.rerunSearch).toHaveBeenCalledWith(repeatSearchSource, '_url_', options);
    });
  });

  describe('cancel()', () => {
    it('should reset search data and emit close event', () => {
      createComponent();

      const closedSpy = jest.spyOn(component.close, 'emit');

      component.cancel();

      expect(closedSpy).toHaveBeenCalled();
      expect(component.autoSelectNameInput).toEqual(false);
      expect(component.searchName).toEqual('');
      expect(component.imgDataURL).toEqual('');
    });
  });

  describe('selectNameInput()', () => {
    it('should set autoSelectNameInput to true', () => {
      createComponent();

      component.selectNameInput();

      expect(component.autoSelectNameInput).toBeTrue();
    });
  });

  describe('editSelection()', () => {
    it('should reset search data', () => {
      createComponent();

      component.init(
        '',
        {
          secondarySearchArea: { searchId: 'parent-search-id' },
        } as PatternSearchArea,
        0
      );

      component.editSelection();

      expect(component.autoSelectNameInput).toEqual(false);
      expect(component.searchName).toEqual('');
      expect(component.imgDataURL).toEqual('');
    });

    it('if primary, should emit editSearchArea event without secondary area', () => {
      createComponent();

      jest.spyOn(component.editSearchArea, 'emit');

      component.editSelection();

      expect(component.editSearchArea.emit).toHaveBeenCalledWith(undefined);
    });

    it('if secondary, should emit editSearchArea event with secondary area', () => {
      createComponent();

      jest.spyOn(component.editSearchArea, 'emit');
      const secondarySearchArea: SecondarySearchArea = {
        searchId: 'parent-search-id',
        centerX: 8,
        centerY: 9,
        height: 2,
        width: 3,
        orientation: 45,
      };
      component.init('', { secondarySearchArea } as PatternSearchArea, 0);

      component.editSelection();

      expect(component.editSearchArea.emit).toHaveBeenCalledWith(secondarySearchArea);
    });

    it('should reset image data url', () => {
      createComponent();

      component.imgDataURL = '_Test_Image_URL_';

      component.editSelection();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      createComponent();

      component.searchName = 'My Fixture';

      component.editSelection();

      expect(component.searchName).toEqual('');
    });
  });

  describe('onChangeRotation()', () => {
    it('should set rotations list for original rotation', () => {
      createComponent();

      component.selectedRotation = { value: 'original', label: 'original' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0]);
      expect(component.customRotationResults).toEqual('0');
    });

    it('should set rotations list for cardinal rotation', () => {
      createComponent();

      component.selectedRotation = { value: '90', label: '90' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0, 90, 180, 270]);
      expect(component.customRotationResults).toEqual('0,90,180,270');
    });

    it('should set rotations list for custom rotation', fakeAsync(() => {
      createComponent();

      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 15;
      component.customRotationEnd = 85;
      component.customRotationInterval = 15;
      component.onChangeRotation();

      tick(300);

      expect(component.rotations).toEqual([15, 30, 45, 60, 75]);
      expect(component.customRotationResults).toEqual('15,30,45,60,75');
    }));
  });

  describe('onChangedInterval()', () => {
    it('should set custom rotation results', fakeAsync(() => {
      createComponent();

      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 12;
      component.customRotationEnd = 90;
      component.customRotationInterval = 10;

      component.onChangedInterval();

      tick(300);

      expect(component.customRotationStart).toEqual(12);
      expect(component.rotations).toEqual([12, 22, 32, 42, 52, 62, 72, 82]);
      expect(component.customRotationResults).toEqual('12,22,32,42,52,62,72,82');
    }));

    it('should adjust customRotationStart if it is greater than customRotationEnd', fakeAsync(() => {
      createComponent();

      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 100;
      component.customRotationEnd = 90;
      component.customRotationInterval = 10;

      component.onChangedInterval();

      tick(300);

      expect(component.customRotationStart).toEqual(90);
      expect(component.rotations).toEqual([90]);
      expect(component.customRotationResults).toEqual('90');
    }));
  });

  describe('isSearchDisabled()', () => {
    it('should return true if rotations list is empty', () => {
      createComponent();
      component.rotations = [];

      expect(component.isSearchDisabled()).toBeTrue();
    });

    it('should return false if rotations list is not empty', () => {
      createComponent();
      component.rotations = [0, 90, 180, 270];

      expect(component.isSearchDisabled()).toBeFalse();
    });
  });
});
