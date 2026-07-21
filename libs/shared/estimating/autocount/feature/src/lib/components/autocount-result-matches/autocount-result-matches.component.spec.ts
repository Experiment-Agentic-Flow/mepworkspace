import { provideZoneChangeDetection, signal, SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  MatchExtended,
  MatchSelection,
  PatternSearchArea,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DxScrollViewTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { AutocountResultMatchesComponent } from './autocount-result-matches.component';

describe('AutocountResultMatchesComponent', () => {
  let component: AutocountResultMatchesComponent;
  let fixture: ComponentFixture<AutocountResultMatchesComponent>;
  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let mepDialogService: MepDialogService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      selectedSearch: signal(undefined),
    });
    spyOnAllFunctions(autocountFacade);

    autocountImageService = MockService(AutocountImageService);

    mepDialogService = MockService(MepDialogService);

    featureFlagsApi = MockService(FeatureFlagsApi, { getFlagStatus: jest.fn().mockReturnValue(signal(false)) });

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
      declarations: [DxScrollViewTestDoubleComponent, AutocountResultMatchesComponent],
      providers: [
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: AutocountImageService, useValue: autocountImageService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutocountResultMatchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should add images to matches', fakeAsync(() => {
      const changes: SimpleChanges = {
        matches: new SimpleChange('old value', 'new value', false),
      };
      component.drawingRotation = 180;
      autocountFacade.selectedSearch = signal({ url: 'expectedUrl' } as SearchResult);
      component.matches = [{ imgDataURL: 'img1', height: 1, width: 2, centerX: 3, centerY: 4 }] as MatchExtended[];
      jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['new value']));

      component.ngOnChanges(changes);

      expect(autocountImageService.getCroppedImageDataURLs).toHaveBeenCalledWith(
        [{ patternHeight: 1, patternWidth: 2, patternX: 3, patternY: 4 } as PatternSearchArea],
        'expectedUrl',
        50,
        180
      );

      tick();

      expect(component.imgDataUrls).toEqual(['new value']);
    }));

    it('should ignore changes when matches is not present', () => {
      component.imgDataUrls = ['existing'];
      const cropSpy = jest.spyOn(autocountImageService, 'getCroppedImageDataURLs');

      component.ngOnChanges({} as SimpleChanges);

      expect(cropSpy).not.toHaveBeenCalled();
      expect(component.imgDataUrls).toEqual(['existing']);
    });

    it('should not add images when matches did not change', fakeAsync(() => {
      const changes: SimpleChanges = {
        drawingRotation: new SimpleChange(0, 180, false),
      };
      autocountFacade.selectedSearch = signal({ url: 'expectedUrl' } as SearchResult);
      component.matches = [{ imgDataURL: 'img1', height: 1, width: 2, centerX: 3, centerY: 4 }] as MatchExtended[];
      jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['new value']));

      component.ngOnChanges(changes);

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();

      tick();

      expect(component.imgDataUrls).toEqual([]);
    }));

    it('should not add images to matches if not selected search', fakeAsync(() => {
      const changes: SimpleChanges = {
        matches: new SimpleChange('old value', 'new value', false),
      };
      component.drawingRotation = 180;
      autocountFacade.selectedSearch = signal(undefined);
      component.matches = [{ imgDataURL: 'img1', height: 1, width: 2, centerX: 3, centerY: 4 }] as MatchExtended[];
      jest.spyOn(autocountImageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['new value']));

      component.ngOnChanges(changes);

      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();

      tick();

      expect(component.imgDataUrls).toEqual([]);
    }));
  });

  describe('toggleSelected', () => {
    let searchMatches: MatchExtended[];

    beforeEach(() => {
      searchMatches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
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
          className: 'match2',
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
          className: 'match3',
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
          className: 'match4',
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
      ];

      component.matches = searchMatches;
      component.searchId = '_searchId_';
    });

    it('should toggle selected status onClick', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: false,
      };

      jest.spyOn(event, 'preventDefault');

      const index = 1;
      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);
      const selectedMatches: MatchSelection[] = [
        {
          searchId: component.searchId,
          className: component.matches[index].className,
          selected: false,
        },
      ];

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });

    it('should toggle selected status for multiple matches onClick when shift key is pressed and current index is greater than lastClicked ', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: true,
      };

      jest.spyOn(event, 'preventDefault');
      fixture = TestBed.createComponent(AutocountResultMatchesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.matches = searchMatches;
      component.searchId = '_searchId_';
      component.lastClicked = 0;

      const index = 3;
      const selectedMatches: MatchSelection[] = [];
      for (let i = component.lastClicked; i <= index; i++) {
        selectedMatches.push({
          searchId: component.searchId,
          className: component.matches[i].className,
          selected: false,
        });
      }

      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(1);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });

    it('should toggle selected status for multiple matches onClick when shift key is pressed and current index is lower than lastClicked ', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: true,
      };

      jest.spyOn(event, 'preventDefault');
      fixture = TestBed.createComponent(AutocountResultMatchesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.matches = searchMatches;
      component.searchId = '_searchId_';
      component.lastClicked = 3;

      const index = 1;
      const selectedMatches = [];
      for (let i = index; i <= component.lastClicked; i++) {
        selectedMatches.push({
          searchId: component.searchId,
          className: component.matches[i].className,
          selected: false,
        });
      }

      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(1);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('onDefineSecondarySearchArea()', () => {
    it('should emit defineSecondarySearchArea', () => {
      const match: MatchExtended = {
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
      };

      const defineSecondarySearchAreaSpy = jest.spyOn(component.defineSecondarySearchArea, 'emit');

      component.onDefineSecondarySearchArea(match);

      expect(defineSecondarySearchAreaSpy).toHaveBeenCalledWith(match);
    });
  });

  describe('onDeleteMatch', () => {
    let searchMatches: MatchExtended[];

    beforeEach(() => {
      searchMatches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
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
          className: 'match2',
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
          className: 'match3',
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
      ];

      component.matches = searchMatches;
      component.searchId = 'search-1';
    });

    it('should call delete on the server if deletion is confirmed in dialog', fakeAsync(() => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      const matchToDelete = component.matches[2];

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(autocountFacade.deletePatternSearchMatches).toHaveBeenCalledWith('search-1', ['match3']);
    }));

    it('should NOT call delete on the server if deletion is NOT confirmed in dialog', fakeAsync(() => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });
      const matchToDelete = component.matches[2];

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(autocountFacade.deletePatternSearchMatches).not.toHaveBeenCalled();
    }));

    it('should delete match for subSearchResult', fakeAsync(() => {
      jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });
      component.subSearchId = '_subSearchId_';
      const matchToDelete = component.matches[2];

      component.onDeleteMatch(matchToDelete);

      tick();

      expect(autocountFacade.deletePatternSearchMatches).toHaveBeenCalledWith('_subSearchId_', ['match3']);
    }));
  });

  describe('secondary search icon', () => {
    const match: MatchExtended = {
      innerX: 20,
      innerY: 20,
      levelName: '',
      className: 'match1',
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
      imgDataURL: '',
    };

    beforeEach(() => {
      component.matches = [match];
    });

    it('should show the secondary search icon when not automated and no subSearchId', () => {
      component.isAutomatedSearch = false;
      component.subSearchId = undefined;

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.ticons-search')).not.toBeNull();
    });

    it('should hide the secondary search icon when isAutomatedSearch is true', () => {
      component.isAutomatedSearch = true;
      component.subSearchId = undefined;

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.ticons-search')).toBeNull();
    });

    it('should hide the secondary search icon when subSearchId is set', () => {
      component.isAutomatedSearch = false;
      component.subSearchId = 'sub-search-id';

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.ticons-search')).toBeNull();
    });

    it('should hide the secondary search icon when autocountAI is true', () => {
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));
      fixture = TestBed.createComponent(AutocountResultMatchesComponent);
      component = fixture.componentInstance;
      component.isAutomatedSearch = false;
      component.subSearchId = undefined;
      component.matches = [match];

      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.ticons-search')).toBeNull();
    });
  });
});
