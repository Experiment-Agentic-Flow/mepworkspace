import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonModule } from '@angular/common';
import { signal } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AutomateSearchCategoryComponent } from './automate-search-category.component';

describe('AutomateSearchCategoryComponent', () => {
  let component: AutomateSearchCategoryComponent;
  let fixture: ComponentFixture<AutomateSearchCategoryComponent>;

  let autocountApi: AutocountApi;
  let drawingsFacade: DrawingsFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      runAIForSelectedDrawings: () => {},
    });
    spyOnAllFunctions(autocountApi);

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiTakeoffAll: signal(false),
      aiTakeoffReceptacles: signal(false),
      aiTakeoffSchedules: signal(false),
    });

    TestBed.configureTestingModule({
      declarations: [AutomateSearchCategoryComponent],
      imports: [
        MockModule(CommonModule),
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
      ],
    }).compileComponents();

    component = null;
    fixture = null;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('initialize', () => {
    it('should initialize AICategories with unsupportedClasses', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'LC_2DCanvas_AutomateTakeoffInternalTesting') {
          return signal(true);
        }
        return signal(false);
      });

      createComponent();

      expect(component.AICategories).toEqual([
        {
          id: AutocountAICategory.OutletsAndReceptacles,
          name: 'drawingsFeature.runAIOnDrawings.categories.outletsAndReceptacles',
          checked: true,
        },
        {
          id: AutocountAICategory.UnsupportedClasses,
          name: 'Unsupported Classes (Testing Only)',
          checked: true,
        },
        ,
      ]);
    });

    it('should initialize AICategories with aiTakeoffAll', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));

      createComponent();

      expect(component.AICategories).toEqual([
        {
          id: AutocountAICategory.OutletsAndReceptacles,
          name: 'drawingsFeature.runAIOnDrawings.categories.outletsAndReceptacles',
          checked: true,
        },
        {
          id: AutocountAICategory.SwitchesAndSensors,
          name: 'drawingsFeature.runAIOnDrawings.categories.switchesAndSensors',
          checked: true,
        },
        {
          id: AutocountAICategory.LightingFixtures,
          name: 'drawingsFeature.runAIOnDrawings.categories.lightingFixtures',
          checked: true,
        },
        {
          id: AutocountAICategory.FireAlarm,
          name: 'drawingsFeature.runAIOnDrawings.categories.fireAlarm',
          checked: true,
        },
        {
          id: AutocountAICategory.Communications,
          name: 'drawingsFeature.runAIOnDrawings.categories.communications',
          checked: true,
        },
        {
          id: AutocountAICategory.MotorsAndControls,
          name: 'drawingsFeature.runAIOnDrawings.categories.motorsAndControls',
          checked: true,
        },
        {
          id: AutocountAICategory.MotorizedAndHVACEquipment,
          name: 'drawingsFeature.runAIOnDrawings.categories.motorizedAndHVACEquipment',
          checked: true,
        },
        {
          id: AutocountAICategory.PowerDistributionEquipment,
          name: 'drawingsFeature.runAIOnDrawings.categories.powerDistributionEquipment',
          checked: true,
        },
      ]);
    });

    it('should not initialize AICategories with aiTakeoffAll when feature is disabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(false));

      createComponent();

      expect(component.AICategories).toEqual([
        {
          id: AutocountAICategory.OutletsAndReceptacles,
          name: 'drawingsFeature.runAIOnDrawings.categories.outletsAndReceptacles',
          checked: true,
        },
      ]);
    });

    it('should initialize AICategories without switchRecognition and unsupportedClasses', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      createComponent();

      expect(component.AICategories).toEqual([
        {
          id: AutocountAICategory.OutletsAndReceptacles,
          name: 'drawingsFeature.runAIOnDrawings.categories.outletsAndReceptacles',
          checked: true,
        },
      ]);
    });

    it('should set areCheckedCategories to true', () => {
      createComponent();

      expect(component.areCheckedCategories).toBeTrue();
    });
  });

  describe('categorySelectionChanged', () => {
    it('should set areCheckedCategories to true if at least one category is checked', () => {
      createComponent();

      component.AICategories = [
        { id: '1', name: 'name', checked: false },
        { id: '2', name: 'name', checked: true },
      ];

      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBeTrue();
    });

    it('should set areCheckedCategories to false if no category is checked', () => {
      createComponent();

      component.AICategories = [
        { id: '1', name: 'name', checked: false },
        { id: '2', name: 'name', checked: false },
      ];

      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBeFalse();
    });
  });

  describe('runAIForSelectedDrawings', () => {
    it('should emit onClose if no selected drawings or categories', () => {
      createComponent();

      jest.spyOn(component.onClose, 'emit');

      component.runAIForSelectedDrawings();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawings).not.toHaveBeenCalled();
    });

    it('should call runAIForSelectedDrawings if selected drawings and categories', () => {
      createComponent();

      jest.spyOn(component.onClose, 'emit');

      drawingsFacade.allActiveDrawings$ = of([{ id: '1', estimateId: '1', pngPath: 'path' } as Drawing]);
      component.selectedDrawingIds = ['1'];
      component.AICategories[0].checked = true;

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawings).toHaveBeenCalledExactlyOnceWith(
        '1',
        ['path'],
        [AutocountAICategory.OutletsAndReceptacles]
      );
    });

    it('should emit onClose after calling runAIForSelectedDrawings', () => {
      createComponent();

      jest.spyOn(component.onClose, 'emit');

      drawingsFacade.allActiveDrawings$ = of([{ id: '1', estimateId: '1', pngPath: 'path' } as Drawing]);
      component.selectedDrawingIds = ['1'];
      component.AICategories[0].checked = true;

      component.runAIForSelectedDrawings();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawings).toHaveBeenCalledBefore(component.onClose.emit as jest.Mock);
    });
  });

  describe('onCancel', () => {
    it('should emit onClose', () => {
      createComponent();

      jest.spyOn(component.onClose, 'emit');

      component.onCancel();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });
  });

  describe('dialog section', () => {
    function getTextContent(selector: string): string {
      const el = fixture.nativeElement.querySelector(selector);
      return el ? el.textContent : '';
    }

    it('should show schedules section if aiTakeoffSchedules is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(() => false);
      createComponent();
      fixture.detectChanges();
      expect(getTextContent('.schedules-title')).toContain('runAIOnDrawings.schedulesForAutoCount');
      expect(getTextContent('.receptacles-title')).not.toContain('runAIOnDrawings.symbolRecognition');
    });

    it('should show receptacles section if aiTakeoffReceptacles is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(() => true);
      createComponent();
      fixture.detectChanges();
      expect(getTextContent('.schedules-title')).not.toContain('runAIOnDrawings.schedulesForAutoCount');
      expect(getTextContent('.receptacles-title')).toContain('runAIOnDrawings.symbolRecognition');
    });

    it('should NOT show schedules nor receptacles section if both are false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => false);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(() => false);
      createComponent();
      fixture.detectChanges();
      expect(getTextContent('.schedules-title')).not.toContain('runAIOnDrawings.schedulesForAutoCount');
      expect(getTextContent('.receptacles-title')).not.toContain('runAIOnDrawings.symbolRecognition');
    });

    it('should show both schedules and receptacles sections if both are true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(() => true);
      createComponent();
      fixture.detectChanges();
      expect(getTextContent('.schedules-title')).toContain('runAIOnDrawings.schedulesForAutoCount');
      expect(getTextContent('.receptacles-title')).toContain('runAIOnDrawings.symbolRecognition');
    });
  });
});
