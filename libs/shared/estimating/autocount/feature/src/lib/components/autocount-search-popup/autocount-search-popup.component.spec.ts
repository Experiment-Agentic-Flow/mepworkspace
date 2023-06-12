import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  DxoTooltipTestDoubleComponent,
  DxPopupTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSearchArea,
  RepeatSearchOptions,
  RepeatSearchSource,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { AutoCountSearchPopupComponent } from './autocount-search-popup.component';
import { featureScopeName } from '../../transloco.scope';
import { of } from 'rxjs';

describe('AutocountSearchPopupComponent', () => {
  let component: AutoCountSearchPopupComponent;
  let fixture: ComponentFixture<AutoCountSearchPopupComponent>;

  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  const dataUrls = ['__test__'];

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);
    autocountFacade.isTranslationLoaded$ = of(false);

    autocountImageService = MockService(AutocountImageService);
    spyOn(autocountImageService, 'getCroppedImageDataURLs').and.returnValue(Promise.resolve(dataUrls));

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
      config: {
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule],
      declarations: [
        DxPopupTestDoubleComponent,
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        AutoCountSearchPopupComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: AutocountImageService,
          useValue: autocountImageService,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should setTranslationLoaded', () => {
      expect(autocountFacade.setTranslationLoaded).toHaveBeenCalledWith(true);
    });

    it('should call translation if translation is loaded', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const spy = spyOn(translocoServiceStub, 'translate');

      TestBed.createComponent(AutoCountSearchPopupComponent);

      expect(spy).toHaveBeenCalledTimes(3);
    });

    it('should not call translation if translation is not loaded', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(false);
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const spy = spyOn(translocoServiceStub, 'translate');

      TestBed.createComponent(AutoCountSearchPopupComponent);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should select default rotation', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);

      fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
      component = fixture.componentInstance;

      expect(component.selectedRotation).not.toBeNull();
      expect(component.selectedRotation.value).toEqual('original');
    });
  });

  describe('init()', () => {
    it('should call getDataUrls', () => {
      component.init('', {} as PatternSearchArea, 0);

      expect(autocountImageService.getCroppedImageDataURLs).toHaveBeenCalled();
    });

    it('should set image data url', async () => {
      await component.init('', {} as PatternSearchArea, 0);

      expect(component.imgDataURL).toEqual(dataUrls[0]);
    });

    it('should set searchInWorkspace = "true" if the search area has the points of workspace', () => {
      component.init('', { points: [{ x: 1, y: 2 }] } as PatternSearchArea, 0);
      expect(component.searchInWorkspace).toBeTruthy();
    });

    it('should set searchInWorkspace = "false" if the search area has not the points of workspace', () => {
      component.init('', {} as PatternSearchArea, 0);
      expect(component.searchInWorkspace).toBeFalsy();
    });

    describe('is not secondary search', () => {
      it('should set showSearchInWorkspace = "true" if the search area has the points of workspace', () => {
        component.init('', { points: [{ x: 1, y: 2 }] } as PatternSearchArea, 0);
        expect(component.showSearchInWorkspace).toBeTruthy();
      });

      it('should set showSearchInWorkspace = "false" if the search area has not the points of workspace', () => {
        component.init('', {} as PatternSearchArea, 0);
        expect(component.showSearchInWorkspace).toBeFalsy();
      });
    });

    describe('is secondary search', () => {
      it('should set showSearchInWorkspace = "false"', () => {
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

  describe('search()', () => {
    it('should emit close event without parent search id', () => {
      component.init(
        '',
        {
          secondarySearchArea: { searchId: 'parent-search-id' },
        } as PatternSearchArea,
        0
      );
      const closedSpy = spyOn(component.close, 'emit');

      component.search();

      expect(closedSpy).toHaveBeenCalledWith(undefined);
    });

    it('should create primary pattern search', () => {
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
      component.search();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith({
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
      });
    });

    it('should create primary pattern search including the points of workspace', () => {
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
      component.search();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith({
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
      });
    });

    [
      { height: 15, width: 20, expectedDelta: 50 },
      { height: 55, width: 20, expectedDelta: 55 },
      { height: 15, width: 60, expectedDelta: 60 },
    ].forEach((testDouble) =>
      it('should create secondary pattern search and set delta correctly', () => {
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
        component.search();

        expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith({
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
        });
      })
    );

    it('should reset image data url', () => {
      component.init('', {} as PatternSearchArea, 0);
      component.imgDataURL = '_Test_Image_URL_';

      component.search();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      component.init('', {} as PatternSearchArea, 0);
      component.searchName = 'My Fixture';

      component.search();

      expect(component.searchName).toEqual('');
    });

    it('should call rerunSearch when edit a search result', () => {
      const autoCountFacadeStub = TestBed.inject(AutocountFacade);
      autoCountFacadeStub.isTranslationLoaded$ = of(true);

      fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
      component = fixture.componentInstance;

      const searchResult: SearchResult = {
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
        rotations: [0],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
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

      component.search();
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

    it('should set shouldSelectNameInput to false', () => {
      component.init('', {} as PatternSearchArea, 0);
      component.search();

      expect(component.shouldSelectNameInput).toEqual(false);
    });
  });

  describe('cancel()', () => {
    it('if primary, should emit close event with no id', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.cancel();

      expect(closedSpy).toHaveBeenCalledWith(undefined);
    });

    it('if secondary, it should emit close event with parent search id', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.init(
        '',
        {
          secondarySearchArea: { searchId: 'parent-search-id' },
        } as PatternSearchArea,
        0
      );
      component.cancel();

      expect(closedSpy).toHaveBeenCalledWith('parent-search-id');
    });

    it('should reset name', () => {
      component.searchName = 'My Fixture';

      component.cancel();

      expect(component.searchName).toEqual('');
    });

    it('should reset image data url', () => {
      component.imgDataURL = '_Test_Image_URL_';

      component.cancel();

      expect(component.imgDataURL).toEqual('');
    });

    it('should set shouldSelectNameInput to false', () => {
      component.cancel();

      expect(component.shouldSelectNameInput).toEqual(false);
    });
  });

  describe('formatConfidence()', () => {
    it('result should contain %', () => {
      expect(component.formatConfidence(80)).toEqual('80%');
    });
  });

  describe('formatDegrees()', () => {
    it('result should contain degrees char', () => {
      expect(component.formatDegrees(10)).toEqual('10°');
    });
  });

  describe('formatRangeSliderLabel()', () => {
    it('should return "Start" if the value = 0', () => {
      const value = 0;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual(`${featureScopeName}.search.customRotationStartLabel`);
    });

    it('should return "End" if the value = 360', () => {
      const value = 360;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual(`${featureScopeName}.search.customRotationEndLabel`);
    });

    it('should return the value as string if value !== 0 or value !==360', () => {
      const value = 10;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual('10');
    });
  });

  describe('editSelection()', () => {
    it('should emit close event without parent search id', () => {
      component.init(
        '',
        {
          secondarySearchArea: { searchId: 'parent-search-id' },
        } as PatternSearchArea,
        0
      );
      const closedSpy = spyOn(component.close, 'emit');

      component.editSelection();

      expect(closedSpy).toHaveBeenCalledWith(undefined);
    });

    it('if primary, should emit editSearchArea event without secondary area', () => {
      spyOn(component.editSearchArea, 'emit');

      component.editSelection();

      expect(component.editSearchArea.emit).toHaveBeenCalledWith(undefined);
    });

    it('if secondary, should emit editSearchArea event with secondary area', () => {
      spyOn(component.editSearchArea, 'emit');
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
      component.imgDataURL = '_Test_Image_URL_';

      component.editSelection();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      component.searchName = 'My Fixture';

      component.editSelection();

      expect(component.searchName).toEqual('');
    });
  });

  describe('onChangeRotation()', () => {
    it('should set rotations list for original rotation', () => {
      component.selectedRotation = { value: 'original', label: 'original' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0]);
      expect(component.customRotationResults).toEqual('0');
    });

    it('should set rotations list for cardinal rotation', () => {
      component.selectedRotation = { value: '90', label: '90' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0, 90, 180, 270]);
      expect(component.customRotationResults).toEqual('0,90,180,270');
    });

    it('should set rotations list for custom rotation', fakeAsync(() => {
      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 15;
      component.customRotationEnd = 85;
      component.customRotationInterval = 15;
      component.onChangeRotation();

      tick(10);

      expect(component.rotations).toEqual([15, 30, 45, 60, 75]);
      expect(component.customRotationResults).toEqual('15,30,45,60,75');
    }));
  });

  describe('onChangedInterval()', () => {
    it('should set custom rotation results', fakeAsync(() => {
      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 12;
      component.customRotationEnd = 90;
      component.customRotationInterval = 10;

      component.onChangedInterval();

      tick(10);

      expect(component.rotations).toEqual([12, 22, 32, 42, 52, 62, 72, 82]);
      expect(component.customRotationResults).toEqual('12,22,32,42,52,62,72,82');
    }));
  });
});
