import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonModule } from '@angular/common';
import { signal, ViewContainerRef, provideZoneChangeDetection } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AutomateSearchCategoryComponent } from './automate-search-category.component';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { By } from '@angular/platform-browser';
import { AiSchedulesListComponent } from '../ai-schedules-list/ai-schedules-list.component';

describe('AutomateSearchCategoryComponent', () => {
  let component: AutomateSearchCategoryComponent;
  let fixture: ComponentFixture<AutomateSearchCategoryComponent>;
  let schedulesApi: SchedulesApi;
  let autocountApi: AutocountApi;
  let drawingsFacade: DrawingsFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;

  beforeEach(() => {

    schedulesApi = MockService(SchedulesApi, {
      createAiDesignationsSuccess$: EMPTY,
      scheduleDrawingSelected: jest.fn(),
      deleteAllSchedules: jest.fn(),
      createAiDesignationsAndContentList: jest.fn(),
      aiSchedules: signal([]),
    });

    autocountApi = MockService(AutocountApi, {
      runAIForSelectedDrawings: () => {},
      runAIForSelectedDrawingsV2: () => {},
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
      declarations: [
        AutomateSearchCategoryComponent,
        MockComponent(AiSchedulesListComponent)
      ],
      imports: [
        MockModule(CommonModule),
        AngularSvgIconModule.forRoot(),
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
         HttpClientTestingModule,
      ],
      providers: [
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SchedulesApi, useValue: schedulesApi },
        provideZoneChangeDetection()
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

    it('should set the ai schedules', () => {
      const schedulesApi = TestBed.inject(SchedulesApi);
      schedulesApi.aiSchedules = signal([{id: '1', name: 'Schedule 1'} as AISchedule]);

      createComponent();

      expect(component.aiSchedules()).toEqual([{id: '1', name: 'Schedule 1'} as AISchedule]);
    });

    it('should set areCheckedCategories to true', () => {
      createComponent();

      expect(component.areCheckedCategories).toBeTrue();
    });
  });

  describe('schedules list component', () => {
    it('should display "No schedules" message when aiSchedules is empty', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      createComponent();
      // Arrange: Ensure the signal is empty (default state)
      component.aiSchedules = signal([]);
      fixture.detectChanges();
      
      // Assert 1: The 'No schedules' message should be visible
      const noSchedulesElement  = fixture.nativeElement.querySelector('.no-schedules-container');
      expect(noSchedulesElement).toBeTruthy();

      // Assert 2: The schedule list component should NOT be rendered
      const listComponent = fixture.debugElement.query(By.css('mep-ai-schedules-list'));
      expect(listComponent).toBeNull();
    });

    it('should render <app-schedule-list> and pass data when aiSchedules is NOT empty', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      createComponent();
      // Arrange: Set the signal to a non-empty array
      const mockSchedules = [
        { id: 1, name: 'Schedule A' },
        { id: 2, name: 'Schedule B' },
      ];
      component.aiSchedules = signal(<any>mockSchedules);
      fixture.detectChanges();

      // Assert 1: The schedule list component should be rendered
      const listComponentDebugElement = fixture.debugElement.query(By.css('mep-ai-schedules-list'));
      expect(listComponentDebugElement).toBeTruthy();
      
      // Assert 2: The 'No schedules' message should NOT be rendered
      const noSchedulesElement  = fixture.nativeElement.querySelector('.no-schedules-container');
      expect(noSchedulesElement).toBeFalsy();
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

  describe('loadAiScheduleReader', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should return early if component is already loaded', async () => {
      // Set isLoaded to true
      component.isLoaded.set(true);
      
      const viewContainerRefClearSpy = jest.spyOn(component['viewContainerRef'], 'clear');
      const viewContainerRefCreateSpy = jest.spyOn(component['viewContainerRef'], 'createComponent');

      await component.loadAiScheduleReader();

      expect(viewContainerRefClearSpy).not.toHaveBeenCalled();
      expect(viewContainerRefCreateSpy).not.toHaveBeenCalled();
    });

    it('should clear viewContainerRef before loading component', async () => {
      component.isLoaded.set(false);

       const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: jest.fn() },
          processButtonClicked: { subscribe: jest.fn() },
          showInProgressSpinner: false,
          title: '',
          description: ''
        }
      };

      const viewContainerRefClearSpy = jest.spyOn(component['viewContainerRef'], 'clear');
      jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);

      await component.loadAiScheduleReader();

      expect(viewContainerRefClearSpy).toHaveBeenCalledTimes(1);
    });

    it('should dynamically import and create AiScheduleReaderComponent', async () => {
      component.isLoaded.set(false);
      
      const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: jest.fn() },
          processButtonClicked: { subscribe: jest.fn() },
          showInProgressSpinner: false,
          title: '',
          description: ''
        }
      };

      jest.spyOn(component['viewContainerRef'], 'clear');
      const viewContainerRefCreateSpy = jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);

      await component.loadAiScheduleReader();

      expect(viewContainerRefCreateSpy).toHaveBeenCalledTimes(1);
      expect(component.aiScheduleReaderComponentRef).toBe(mockComponentRef);
    });

    it('should subscribe to cancelButtonClicked event', async () => {
      component.isLoaded.set(false);
      
      const mockSubscribe = jest.fn();
      const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: mockSubscribe },
          processButtonClicked: { subscribe: jest.fn() },
          destroy(){},
          showInProgressSpinner: false,
          title: '',
          description: ''
        }
      };

      jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);
      jest.spyOn(component, 'onSchedulePopupCancelButtonClicked').mockReturnValue();

      await component.loadAiScheduleReader();

      expect(mockSubscribe).toHaveBeenCalledWith(expect.any(Function));
      
      // Verify the callback function calls the correct method
      const subscribedCallback = mockSubscribe.mock.calls[0][0];
      subscribedCallback();
      expect(component.onSchedulePopupCancelButtonClicked).toHaveBeenCalled();
    });

    it('should subscribe to processButtonClicked event', async () => {
      component.isLoaded.set(false);
      
      const mockSubscribe = jest.fn();
      const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: jest.fn() },
          processButtonClicked: { subscribe: mockSubscribe },
          showInProgressSpinner: false,
          title: '',
          description: '',
          destroy: jest.fn(),
        }
      };

      jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);
      jest.spyOn(component, 'onProcessSchedulesClicked').mockReturnValue();

      await component.loadAiScheduleReader();

      expect(mockSubscribe).toHaveBeenCalledWith(expect.any(Function));
      
      // Verify the callback function calls the correct method
      const subscribedCallback = mockSubscribe.mock.calls[0][0];
      subscribedCallback();
      expect(component.onProcessSchedulesClicked).toHaveBeenCalled();
    });

    it('should set component instance properties correctly', async () => {
      component.isLoaded.set(false);
      component.showInProgressSpinner = true;

      const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: jest.fn() },
          processButtonClicked: { subscribe: jest.fn() },
          showInProgressSpinner: false,
          title: '',
          description: '',
          showScheduleCategories : false,
        }
      };

      jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);

      await component.loadAiScheduleReader();

      expect(mockComponentRef.instance.showInProgressSpinner).toBe(true);
      expect(mockComponentRef.instance.showScheduleCategories).toBe(true);
      expect(mockComponentRef.instance.title).toBe('drawingsFeature.schedules.title');
      expect(mockComponentRef.instance.description).toBe('drawingsFeature.schedules.description');
    });

    it('should set isLoaded to true after successful component creation', async () => {
      component.isLoaded.set(false);
      
      const mockComponentRef = {
        instance: {
          cancelButtonClicked: { subscribe: jest.fn() },
          processButtonClicked: { subscribe: jest.fn() },
          showInProgressSpinner: false,
          title: '',
          description: ''
        }
      };

       jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);

      expect(component.isLoaded()).toBeFalsy();

      await component.loadAiScheduleReader();

      expect(component.isLoaded()).toBeTruthy();
    });

    it('should handle import error gracefully and log error', async () => {
      component.isLoaded.set(false);
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Mock the dynamic import to throw an error
      jest.doMock('@hcworkspace/shared/estimating/schedules/feature', () => {
        throw new Error('Import failed');
      });

      await component.loadAiScheduleReader();

      expect(consoleSpy).toHaveBeenCalledWith('Failed to load AiScheduleReaderComponent', expect.any(Error));
      expect(component.isLoaded()).toBeFalsy();

      consoleSpy.mockRestore();
    });

    it('should handle createComponent error gracefully and log error', async () => {
      component.isLoaded.set(false);
      
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      jest.spyOn(component['viewContainerRef'], 'createComponent').mockImplementation(() => {
        throw new Error('CreateComponent failed');
      });

      await component.loadAiScheduleReader();

      expect(consoleSpy).toHaveBeenCalledWith('Failed to load AiScheduleReaderComponent', expect.any(Error));
      expect(component.isLoaded()).toBeFalsy();

      consoleSpy.mockRestore();
    });
  });

  describe('onScanSchedulesClicked', () => {
    it('should call loadAiScheduleReader', async () => {
      createComponent();    
      jest.spyOn(component, 'loadAiScheduleReader').mockImplementation();
      
      await component.onScanSchedulesClicked();

      expect(component.loadAiScheduleReader).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('onSchedulePopupCancelButtonClicked', () => {
    it('should destroy aiScheduleReaderComponentRef and set isLoaded to false', () => {
      createComponent();  
      component.aiScheduleReaderComponentRef = {
        destroy: jest.fn(),
      } as any; 
      component.isLoaded.set(true);

      component.onSchedulePopupCancelButtonClicked();

      expect(component.aiScheduleReaderComponentRef.destroy).toHaveBeenCalledTimes(1);
      expect(component.isLoaded()).toBeFalsy();
    });
  });

  describe('onProcessSchedulesClicked', () => {
    it('should set showInProgressSpinner to false and isLoaded to false and destroy the schedule reader component', () => {
      createComponent();  
        component.aiScheduleReaderComponentRef = {
        destroy: jest.fn(),
      } as any; 
      component.showInProgressSpinner = false;  

      component.onProcessSchedulesClicked();

      expect(component.showInProgressSpinner).toBeFalse();
      expect(component.aiScheduleReaderComponentRef.destroy).toHaveBeenCalledTimes(1);
      expect(component.isLoaded()).toBeFalsy();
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

  describe('runAIForSelectedDrawingsV2', () => {
    beforeEach(() => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      createComponent();
    });

    it('should emit onClose if no selected drawings', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([]);
      component.selectedDrawingIds = [];

      component.runAIForSelectedDrawingsV2();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
    });

    it('should emit onClose if no categories and no schedule items selected', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([{ id: '1', estimateId: '1', pngPath: 'path.png', pdfPath: 'path.pdf' } as Drawing]);
      component.selectedDrawingIds = ['1'];
      component.AICategories = [{ id: '1', name: 'Cat 1', checked: false }];
      component.selectedScheduleItems = [];

      component.runAIForSelectedDrawingsV2();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
    });

    it('should call runAIForSelectedDrawingsV2 with selected drawings and categories', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
        { id: '2', estimateId: 'estimate-1', pngPath: 'drawing2.png', pdfPath: 'drawing2.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1', '2'];
      component.AICategories = [
        { id: AutocountAICategory.OutletsAndReceptacles, name: 'Outlets', checked: true },
        { id: AutocountAICategory.SwitchesAndSensors, name: 'Switches', checked: false },
      ];

      component.runAIForSelectedDrawingsV2();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [
          { pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' },
          { pngDrawingUrl: 'drawing2.png', pdfDrawingUrl: 'drawing2.pdf' },
        ],
        [AutocountAICategory.OutletsAndReceptacles],
        []
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should call runAIForSelectedDrawingsV2 with schedule items', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.AICategories = [{ id: AutocountAICategory.OutletsAndReceptacles, name: 'Outlets', checked: true }];
      component.selectedScheduleItems = [
        { key: 'schedule-1', category: 'communications' },
        { key: 'schedule-2', category: 'fireAlarm' },
      ];

      component.runAIForSelectedDrawingsV2();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [AutocountAICategory.OutletsAndReceptacles],
        [
          { key: 'schedule-1', category: 'communications' },
          { key: 'schedule-2', category: 'fireAlarm' },
        ]
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should set category to "uncategorized" for schedule items without category', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.AICategories = [{ id: AutocountAICategory.OutletsAndReceptacles, name: 'Outlets', checked: true }];
      component.selectedScheduleItems = [
        { key: 'schedule-1', category: null },
        { key: 'schedule-2', category: undefined },
        { key: 'schedule-3', category: '' },
      ];

      component.runAIForSelectedDrawingsV2();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [AutocountAICategory.OutletsAndReceptacles],
        [
          { key: 'schedule-1', category: 'Uncategorized' },
          { key: 'schedule-2', category: 'Uncategorized' },
          { key: 'schedule-3', category: 'Uncategorized' },
        ]
      );
    });

    it('should proceed with only schedule items when no categories are checked', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.AICategories = [{ id: AutocountAICategory.OutletsAndReceptacles, name: 'Outlets', checked: false }];
      component.selectedScheduleItems = [{ key: 'schedule-1', category: 'communications' }];

      component.runAIForSelectedDrawingsV2();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [],
        [{ key: 'schedule-1', category: 'communications' }]
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should filter out drawings without png paths', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
        { id: '2', estimateId: 'estimate-1', pngPath: null, pdfPath: 'drawing2.pdf' } as Drawing,
        { id: '3', estimateId: 'estimate-1', pngPath: undefined, pdfPath: 'drawing3.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1', '2', '3'];
      component.AICategories = [{ id: AutocountAICategory.OutletsAndReceptacles, name: 'Outlets', checked: true }];

      component.runAIForSelectedDrawingsV2();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [AutocountAICategory.OutletsAndReceptacles],
        []
      );
    });

    it('should call runAIForSelectedDrawingsV2 when aiTakeoffSchedules is enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      const runV2Spy = jest.spyOn(component, 'runAIForSelectedDrawingsV2');
      
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.AICategories[0].checked = true;

      component.runAIForSelectedDrawings();

      expect(runV2Spy).toHaveBeenCalled();
      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalled();
      expect(autocountApi.runAIForSelectedDrawings).not.toHaveBeenCalled();
    });
  });

  describe('onScheduleSelectionChanged', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should populate selectedScheduleItems from selected schedules', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [
            { id: 'des-1', name: 'Designation 1' } as any,
            { id: 'des-2', name: 'Designation 2' } as any,
          ],
        } as AISchedule,
        {
          id: 'schedule-2',
          name: 'Schedule B',
          category: 'FireAlarm',
          designations: [{ id: 'des-3', name: 'Designation 3' } as any],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems).toEqual([
        { key: 'des-1', category: 'Communications' },
        { key: 'des-2', category: 'Communications' },
        { key: 'des-3', category: 'FireAlarm' },
      ]);
    });

    it('should clear selectedScheduleItems before populating', () => {
      component.selectedScheduleItems = [
        { key: 'old-1', category: 'old-category' },
      ];

      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [{ id: 'des-1', name: 'Designation 1' } as any],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems).toEqual([
        { key: 'des-1', category: 'Communications' },
      ]);
      expect(component.selectedScheduleItems).not.toContainEqual({ key: 'old-1', category: 'old-category' });
    });

    it('should handle empty schedules array', () => {
      component.selectedScheduleItems = [{ key: 'old-1', category: 'old-category' }];

      component.onScheduleSelectionChanged([]);

      expect(component.selectedScheduleItems).toEqual([]);
    });

    it('should handle schedules without designations', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems).toEqual([]);
    });

    it('should call setCheckedCategories after updating selectedScheduleItems', () => {
      const setCheckedSpy = jest.spyOn<any>(component, 'setCheckedCategories');
      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [{ id: 'des-1', name: 'Designation 1' } as any],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(setCheckedSpy).toHaveBeenCalled();
    });

    it('should set areCheckedCategories to true when schedules are selected', () => {
      component.AICategories = [{ id: '1', name: 'Cat', checked: false }];
      component.areCheckedCategories = false;

      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [{ id: 'des-1', name: 'Designation 1' } as any],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.areCheckedCategories).toBe(true);
    });

    it('should preserve category information for each designation', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [
            { id: 'des-1', name: 'Designation 1' } as any,
            { id: 'des-2', name: 'Designation 2' } as any,
          ],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems[0].category).toBe('Communications');
      expect(component.selectedScheduleItems[1].category).toBe('Communications');
    });
  });

  describe('setCheckedCategories', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should set areCheckedCategories to true when at least one category is checked', () => {
      component.AICategories = [
        { id: '1', name: 'Cat1', checked: false },
        { id: '2', name: 'Cat2', checked: true },
      ];
      component.selectedScheduleItems = [];

      component['setCheckedCategories']();

      expect(component.areCheckedCategories).toBe(true);
    });

    it('should set areCheckedCategories to true when schedule items are selected', () => {
      component.AICategories = [{ id: '1', name: 'Cat1', checked: false }];
      component.selectedScheduleItems = [{ key: 'schedule-1', category: 'communications' }];

      component['setCheckedCategories']();

      expect(component.areCheckedCategories).toBe(true);
    });

    it('should set areCheckedCategories to true when both categories and schedules are selected', () => {
      component.AICategories = [{ id: '1', name: 'Cat1', checked: true }];
      component.selectedScheduleItems = [{ key: 'schedule-1', category: 'communications' }];

      component['setCheckedCategories']();

      expect(component.areCheckedCategories).toBe(true);
    });

    it('should set areCheckedCategories to false when no categories or schedules are selected', () => {
      component.AICategories = [
        { id: '1', name: 'Cat1', checked: false },
        { id: '2', name: 'Cat2', checked: false },
      ];
      component.selectedScheduleItems = [];

      component['setCheckedCategories']();

      expect(component.areCheckedCategories).toBe(false);
    });
  });
});
