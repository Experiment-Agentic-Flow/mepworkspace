import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonModule } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { PatternSymbolCategory } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AISchedule, AIScheduleStatus, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MEPDialogResult, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AiSchedulesListComponent } from '../ai-schedules-list/ai-schedules-list.component';
import { AutomateSearchCategoryComponent } from './automate-search-category.component';

describe('AutomateSearchCategoryComponent', () => {
  let component: AutomateSearchCategoryComponent;
  let fixture: ComponentFixture<AutomateSearchCategoryComponent>;
  let schedulesApi: SchedulesApi;
  let autocountApi: AutocountApi;
  let drawingsFacade: DrawingsFacade;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;
  let dialogService: MepDialogService;

  beforeEach(() => {
    schedulesApi = MockService(SchedulesApi, {
      createAiDesignationsSuccess$: EMPTY,
      createAiDesignationsFailed$: EMPTY,
      loadSchedulesSuccess$: EMPTY,
      loadSchedulesFailed$: EMPTY,
      scheduleDrawingSelected: jest.fn(),
      deleteAllSchedules: jest.fn(),
      createAiDesignationsAndContentList: jest.fn(),
      loadSchedules: jest.fn(),
      aiSchedulesPending: signal([]),
      aiSchedulesCreated: signal([]),
      schedulesLoaded: signal(false),
      createSchedulesComplete: jest.fn(),
      loadedSchedules: signal([]),
    });

    autocountApi = MockService(AutocountApi, {
      runAIForSelectedDrawingsV2: jest.fn(),
      loadAISymbolCategories: jest.fn(),
      AISymbolCategories: signal([]),
    });

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      aiTakeoffAll: signal(false),
      aiTakeoffReceptacles: signal(false),
      aiTakeoffSchedules: signal(false),
      aiTakeoffDesignations: signal(false),
    });

    toastService = MockService(MepToastService, {
      error: jest.fn(),
      success: jest.fn(),
      info: jest.fn(),
      warning: jest.fn(),
    });

    dialogService = MockService(MepDialogService, {
      customDialogWithMultipleResults: jest.fn().mockReturnValue({ afterClosed$: EMPTY }),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('default-estimate-id'),
      selectedEstimateIndustry: signal(Industry.Electrical),
    });

    TestBed.configureTestingModule({
      declarations: [
        AutomateSearchCategoryComponent,
        MockComponent(AiSchedulesListComponent),
        MockDirective(SpinnerDirective),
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
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SchedulesApi, useValue: schedulesApi },
        { provide: MepToastService, useValue: toastService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MepDialogService, useValue: dialogService },
        provideZoneChangeDetection(),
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
    describe('categories computed signal', () => {
      it('should include OutletsAndReceptacles when aiTakeoffReceptacles is enabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(false));

        createComponent();

        expect(component.categories().length).toBe(1);
        expect(component.categories()[0]).toEqual({
          id: PatternSymbolCategory.OutletsAndReceptacles,
          name: 'autoCount.categories.OUTLETS_AND_RECEPTACLES',
          checked: true,
        });
        expect(component.areCheckedCategories).toBeTrue();
      });

      it('should include aiTakeoffAll categories but not OutletsAndReceptacles when only aiTakeoffAll is enabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(false));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));

        createComponent();

        const categoryIds = component.categories().map((c) => c.id);
        expect(categoryIds).toContain(PatternSymbolCategory.SwitchesAndSensors);
        expect(categoryIds).toContain(PatternSymbolCategory.LightingFixtures);
        expect(categoryIds).not.toContain(PatternSymbolCategory.OutletsAndReceptacles);
        expect(component.areCheckedCategories).toBeTrue();
      });

      it('should return empty categories when both feature flags are disabled', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(false));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(false));

        createComponent();

        expect(component.categories().length).toBe(0);
        expect(component.areCheckedCategories).toBeFalse();
      });

      it('should use correct translation key for OutletsAndReceptacles category', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));

        createComponent();

        expect(component.categories()[0].name).toBe('autoCount.categories.OUTLETS_AND_RECEPTACLES');
      });

      it('should set correct category id for OutletsAndReceptacles', () => {
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));

        createComponent();

        expect(component.categories()[0].id).toBe(PatternSymbolCategory.OutletsAndReceptacles);
      });
    });

    it('should return all electrical categories in correct order when aiTakeoffAll and aiTakeoffReceptacles are enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));

      createComponent();

      expect(component.categories()).toEqual([
        {
          id: PatternSymbolCategory.LightingFixtures,
          name: 'autoCount.categories.LIGHTING_FIXTURES',
          checked: true,
        },
        {
          id: PatternSymbolCategory.OutletsAndReceptacles,
          name: 'autoCount.categories.OUTLETS_AND_RECEPTACLES',
          checked: true,
        },
        {
          id: PatternSymbolCategory.SwitchesAndSensors,
          name: 'autoCount.categories.SWITCHES_AND_SENSORS',
          checked: true,
        },
        {
          id: PatternSymbolCategory.MotorsAndControls,
          name: 'autoCount.categories.MOTORS_AND_CONTROLS',
          checked: true,
        },
        {
          id: PatternSymbolCategory.MotorizedAndHvacEquipment,
          name: 'autoCount.categories.MOTORIZED_AND_HVAC_EQUIPMENT',
          checked: true,
        },
        {
          id: PatternSymbolCategory.FireAlarm,
          name: 'autoCount.categories.FIRE_ALARM',
          checked: true,
        },
        {
          id: PatternSymbolCategory.PowerDistributionEquipment,
          name: 'autoCount.categories.POWER_DISTRIBUTION_EQUIPMENT',
          checked: true,
        },
        {
          id: PatternSymbolCategory.Communications,
          name: 'autoCount.categories.COMMUNICATIONS',
          checked: true,
        },
      ]);
    });

    it('should return empty categories when aiTakeoffAll is disabled and no features enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(false));

      createComponent();

      expect(component.categories()).toEqual([]);
    });

    it('should return empty categories with default feature flags', () => {
      createComponent();

      expect(component.categories()).toEqual([]);
    });

    it('should set the ai schedules', () => {
      const schedulesApi = TestBed.inject(SchedulesApi);
      schedulesApi.loadedSchedules = signal([{ id: '1', name: 'Schedule 1' } as AISchedule]);

      createComponent();

      expect(component.loadedSchedules()).toEqual([{ id: '1', name: 'Schedule 1' } as AISchedule]);
    });
  });

  describe('schedules list component', () => {
    it('should display "No schedules" message when loadedSchedules is empty', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      createComponent();
      // Arrange: Ensure the signal is empty (default state)
      component.loadedSchedules = signal([]);
      fixture.detectChanges();

      // Assert 1: The 'No schedules' message should be visible
      const noSchedulesElement = fixture.nativeElement.querySelector('.no-schedules-container');
      expect(noSchedulesElement).toBeTruthy();

      // Assert 2: The schedule list component should NOT be rendered
      const listComponent = fixture.debugElement.query(By.css('mep-ai-schedules-list'));
      expect(listComponent).toBeNull();
    });

    it('should render <app-schedule-list> and pass data when loadedSchedules is NOT empty', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffSchedules').mockImplementation(() => true);
      createComponent();
      // Arrange: Set the signal to a non-empty array
      const mockSchedules = [
        { id: 1, name: 'Schedule A' },
        { id: 2, name: 'Schedule B' },
      ];
      component.loadedSchedules = signal(<any>mockSchedules);
      fixture.detectChanges();

      // Assert 1: The schedule list component should be rendered
      const listComponentDebugElement = fixture.debugElement.query(By.css('mep-ai-schedules-list'));
      expect(listComponentDebugElement).toBeTruthy();

      // Assert 2: The 'No schedules' message should NOT be rendered
      const noSchedulesElement = fixture.nativeElement.querySelector('.no-schedules-container');
      expect(noSchedulesElement).toBeFalsy();
    });
  });

  describe('categorySelectionChanged', () => {
    it('should set areCheckedCategories to true when at least one category exists', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      createComponent();

      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBeTrue();
    });

    it('should set areCheckedCategories to false when no categories exist and no schedule items', () => {
      createComponent();

      component.selectedScheduleItems = [];
      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBeFalse();
    });

    it('should set areCheckedCategories to true when schedule items are selected', () => {
      createComponent();
      component.selectedScheduleItems = [{ key: 'schedule-1', category: PatternSymbolCategory.Communications }];

      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBe(true);
    });

    it('should set areCheckedCategories to false when no categories and no schedules are selected', () => {
      createComponent();
      component.selectedScheduleItems = [];

      component.categorySelectionChanged();

      expect(component.areCheckedCategories).toBe(false);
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
          description: '',
        },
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
          description: '',
        },
      };

      jest.spyOn(component['viewContainerRef'], 'clear');
      const viewContainerRefCreateSpy = jest
        .spyOn(component['viewContainerRef'], 'createComponent')
        .mockReturnValue(mockComponentRef as any);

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
          destroy() {},
          showInProgressSpinner: false,
          title: '',
          description: '',
        },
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
        },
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
          showScheduleCategories: false,
        },
      };

      jest.spyOn(component['viewContainerRef'], 'createComponent').mockReturnValue(mockComponentRef as any);

      await component.loadAiScheduleReader();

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
          description: '',
        },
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

  describe('runAIForSelectedDrawings', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should emit onClose if no selected drawings', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([]);
      component.selectedDrawingIds = [];

      component.runAIForSelectedDrawings();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
    });

    it('should emit onClose if no categories and no schedule items selected', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: '1', pngPath: 'path.png', pdfPath: 'path.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.selectedScheduleItems = [];

      component.runAIForSelectedDrawings();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawingsV2).not.toHaveBeenCalled();
    });

    it('should call runAIForSelectedDrawingsV2 with selected drawings and categories', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
        { id: '2', estimateId: 'estimate-1', pngPath: 'drawing2.png', pdfPath: 'drawing2.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1', '2'];

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [
          { pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' },
          { pngDrawingUrl: 'drawing2.png', pdfDrawingUrl: 'drawing2.pdf' },
        ],
        [PatternSymbolCategory.OutletsAndReceptacles],
        []
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should call runAIForSelectedDrawingsV2 with schedule items', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.selectedScheduleItems = [
        { key: 'schedule-1', category: PatternSymbolCategory.Communications },
        { key: 'schedule-2', category: PatternSymbolCategory.FireAlarm },
      ];

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [PatternSymbolCategory.OutletsAndReceptacles],
        [
          { key: 'schedule-1', category: PatternSymbolCategory.Communications },
          { key: 'schedule-2', category: PatternSymbolCategory.FireAlarm },
        ]
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should set category to "uncategorized" for schedule items without category', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      createComponent();

      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.selectedScheduleItems = [
        { key: 'schedule-1', category: null },
        { key: 'schedule-2', category: undefined }, // TODO: this can't actually be set to undefined, `selectedScheduleItems` should not be public and set from test
      ];

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [PatternSymbolCategory.OutletsAndReceptacles],
        [
          { key: 'schedule-1', category: null },
          { key: 'schedule-2', category: undefined }, // TODO: this can't actually be set to undefined, `selectedScheduleItems` should not be public and set from test
        ]
      );
    });

    it('should proceed with only schedule items when no categories exist', () => {
      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];
      component.selectedScheduleItems = [{ key: 'schedule-1', category: PatternSymbolCategory.Communications }];

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [],
        [{ key: 'schedule-1', category: PatternSymbolCategory.Communications }]
      );
      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
    });

    it('should filter out drawings without png paths', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: 'estimate-1', pngPath: 'drawing1.png', pdfPath: 'drawing1.pdf' } as Drawing,
        { id: '2', estimateId: 'estimate-1', pngPath: null, pdfPath: 'drawing2.pdf' } as Drawing,
        { id: '3', estimateId: 'estimate-1', pngPath: undefined, pdfPath: 'drawing3.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1', '2', '3'];

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'estimate-1',
        [{ pngDrawingUrl: 'drawing1.png', pdfDrawingUrl: 'drawing1.pdf' }],
        [PatternSymbolCategory.OutletsAndReceptacles],
        []
      );
    });

    it('should call runAIForSelectedDrawingsV2 before emitting onClose', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      jest.spyOn(component.onClose, 'emit');
      drawingsFacade.allActiveDrawings$ = of([
        { id: '1', estimateId: '1', pngPath: 'path', pdfPath: 'path.pdf' } as Drawing,
      ]);
      component.selectedDrawingIds = ['1'];

      component.runAIForSelectedDrawings();

      expect(component.onClose.emit).toHaveBeenCalledTimes(1);
      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledBefore(component.onClose.emit as jest.Mock);
    });

    it('should handle empty selectedScheduleItems array', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedDrawingIds = ['drawing-1'];
      component.selectedScheduleItems = [];
      drawingsFacade.allActiveDrawings$ = of([
        { id: 'drawing-1', pngPath: 'path.png', pdfPath: 'path.pdf', estimateId: 'est-1' } as Drawing,
      ]);

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'est-1',
        [{ pngDrawingUrl: 'path.png', pdfDrawingUrl: 'path.pdf' }],
        [PatternSymbolCategory.OutletsAndReceptacles],
        []
      );
    });

    it('should map schedules to uncategorized when category is null', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.selectedDrawingIds = ['drawing-1'];
      component.selectedScheduleItems = [{ key: 'key1', category: null }];
      drawingsFacade.allActiveDrawings$ = of([
        { id: 'drawing-1', pngPath: 'path.png', pdfPath: 'path.pdf', estimateId: 'est-1' } as Drawing,
      ]);

      component.runAIForSelectedDrawings();

      expect(autocountApi.runAIForSelectedDrawingsV2).toHaveBeenCalledWith(
        'est-1',
        [{ pngDrawingUrl: 'path.png', pdfDrawingUrl: 'path.pdf' }],
        [PatternSymbolCategory.OutletsAndReceptacles],
        [{ key: 'key1', category: null }]
      );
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
            { id: 'des-1', description: 'Designation 1', key: 'key-1' },
            { id: 'des-2', description: 'Designation 2', key: 'key-2' },
          ],
        } as AISchedule,
        {
          id: 'schedule-2',
          name: 'Schedule B',
          category: 'FireAlarm',
          designations: [{ id: 'des-3', description: 'Designation 3', key: 'key-3' }],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems).toEqual([
        { key: 'key-1', category: PatternSymbolCategory.Communications },
        { key: 'key-2', category: PatternSymbolCategory.Communications },
        { key: 'key-3', category: PatternSymbolCategory.FireAlarm },
      ]);
    });

    it('should clear selectedScheduleItems before populating', () => {
      component.selectedScheduleItems = [{ key: 'old-1', category: PatternSymbolCategory.FireAlarm }];

      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [{ id: 'des-1', name: 'Designation 1', key: 'key-1' } as any],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems).toEqual([
        { key: 'key-1', category: PatternSymbolCategory.Communications },
      ]);
      expect(component.selectedScheduleItems).not.toContainEqual({
        key: 'old-1',
        category: PatternSymbolCategory.FireAlarm,
      });
    });

    it('should handle empty schedules array', () => {
      component.selectedScheduleItems = [{ key: 'old-1', category: PatternSymbolCategory.FireAlarm }];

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

    it('should handle uncategorized schedules', () => {
      const schedules = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: '' as ScheduleCategory, // observed in HON-36832 that uncategorized schedules have empty string as category causing this https://jira.trimble.tools/browse/HON-36832?focusedCommentId=12360024
          designations: [{ key: 'A1' }, { key: 'A2' }],
        },
      ] as AISchedule[];

      component.onScheduleSelectionChanged(schedules);

      expect(component.selectedScheduleItems).toEqual([
        { category: null, key: 'A1' },
        { category: null, key: 'A2' },
      ]);
    });

    it('should call setCheckedCategories after updating selectedScheduleItems', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 'schedule-1',
          name: 'Schedule A',
          category: 'Communications',
          designations: [{ id: 'des-1', name: 'Designation 1' } as any],
        } as AISchedule,
      ];

      component.areCheckedCategories = false;
      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.areCheckedCategories).toBeTrue();
    });

    it('should set areCheckedCategories to true when schedules are selected', () => {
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
            { id: 'des-1', description: 'Designation 1' },
            { id: 'des-2', description: 'Designation 2' },
          ],
        } as AISchedule,
      ];

      component.onScheduleSelectionChanged(mockSchedules);

      expect(component.selectedScheduleItems[0].category).toBe(PatternSymbolCategory.Communications);
      expect(component.selectedScheduleItems[1].category).toBe(PatternSymbolCategory.Communications);
    });

    it('should set areCheckedCategories to false when empty schedules and no categories', () => {
      component.areCheckedCategories = true;

      component.onScheduleSelectionChanged([]);

      expect(component.areCheckedCategories).toBe(false);
    });

    it('should keep areCheckedCategories true when categories exist even with empty schedules', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      fixture = TestBed.createComponent(AutomateSearchCategoryComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.areCheckedCategories = false;

      component.onScheduleSelectionChanged([]);

      expect(component.areCheckedCategories).toBe(true);
    });
  });

  describe('constructor subscriptions', () => {
    it('should call scheduleProcessing when createAiDesignationsSuccess$ emits', () => {
      const subject = new Subject<{ drawingId: string }>();
      schedulesApi.createAiDesignationsSuccess$ = subject.asObservable();
      schedulesApi.createAiDesignationsFailed$ = EMPTY;
      schedulesApi.loadSchedulesSuccess$ = EMPTY;

      const comp = createComponent();
      jest.spyOn(comp, 'scheduleProcessing');

      subject.next({ drawingId: 'drawing-1' });

      expect(comp.scheduleProcessing).toHaveBeenCalled();
    });

    it('should call scheduleProcessing when createAiDesignationsFailed$ emits', () => {
      const subject = new Subject<{ correlationId: string; description: string; errorMessage: string }>();
      schedulesApi.createAiDesignationsSuccess$ = EMPTY;
      schedulesApi.createAiDesignationsFailed$ = subject.asObservable();
      schedulesApi.loadSchedulesSuccess$ = EMPTY;

      const comp = createComponent();
      jest.spyOn(comp, 'scheduleProcessing');

      subject.next({ correlationId: 'cor-1', description: 'desc', errorMessage: 'error' });

      expect(comp.scheduleProcessing).toHaveBeenCalled();
    });

    it('should set loadSchedulesInProgress to false and close popup when loadSchedulesSuccess$ emits', () => {
      const subject = new Subject<{ schedules: AISchedule[] }>();
      schedulesApi.createAiDesignationsSuccess$ = EMPTY;
      schedulesApi.createAiDesignationsFailed$ = EMPTY;
      schedulesApi.loadSchedulesSuccess$ = subject.asObservable();

      const comp = createComponent();
      comp.loadSchedulesInProgress = true;
      jest.spyOn(comp, 'closePopUp');

      subject.next({ schedules: [{ id: 'schedule-1', name: 'Schedule A' } as AISchedule] });

      expect(comp.loadSchedulesInProgress).toBe(false);
      expect(comp.closePopUp).toHaveBeenCalled();
    });

    it('should load Schedules if schedules not loaded', () => {
      const subject = new Subject<{ drawingId: string }>();
      schedulesApi.createAiDesignationsSuccess$ = subject.asObservable();
      schedulesApi.createAiDesignationsFailed$ = EMPTY;
      schedulesApi.loadSchedulesSuccess$ = EMPTY;
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-999');
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockReturnValue(false);

      const comp = createComponent();
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('estimate-999', [['Estimating:Schedules']]);
    });

    it('should not load Schedules if schedules already loaded', () => {
      const subject = new Subject<{ drawingId: string }>();
      schedulesApi.createAiDesignationsSuccess$ = subject.asObservable();
      schedulesApi.createAiDesignationsFailed$ = EMPTY;
      schedulesApi.loadSchedulesSuccess$ = EMPTY;
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-999');
      jest.spyOn(schedulesApi, 'schedulesLoaded').mockReturnValue(true);

      const comp = createComponent();
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });
  });

  describe('scheduleProcessing', () => {
    beforeEach(() => {
      createComponent();
      // Reset call counts from constructor
      jest.clearAllMocks();
    });

    it('should close the popup and clear pending schedules when all pending schedules are created successfully', () => {
      jest.spyOn(schedulesApi, 'createSchedulesComplete');
      jest.spyOn(schedulesApi, 'aiSchedulesPending').mockReturnValue([{ id: '1' } as any, { id: '2' } as any]);
      jest
        .spyOn(schedulesApi, 'aiSchedulesCreated')
        .mockReturnValue([{ id: '1', status: 'success' } as any, { id: '2', status: 'success' } as any]);
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-999');
      component.loadSchedulesInProgress = true;
      jest.spyOn(component, 'closePopUp');

      component.scheduleProcessing();

      expect(component.loadSchedulesInProgress).toBe(false);
      expect(toastService.error).not.toHaveBeenCalled();
      expect(schedulesApi.createSchedulesComplete).toHaveBeenCalled();
      expect(component.closePopUp).toHaveBeenCalled();
    });

    it('should show error toast when any schedule creation fails', () => {
      jest.spyOn(schedulesApi, 'aiSchedulesPending').mockReturnValue([{ id: '1' } as any, { id: '2' } as any]);
      jest
        .spyOn(schedulesApi, 'aiSchedulesCreated')
        .mockReturnValue([{ id: '1', status: 'success' } as any, { id: '2', status: AIScheduleStatus.failure } as any]);
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-999');
      component.loadSchedulesInProgress = true;
      jest.spyOn(component, 'closePopUp').mockReturnValue();

      component.scheduleProcessing();

      expect(toastService.error).toHaveBeenCalledWith('drawingsFeature.schedules.saveSchedulesFailed');
      expect(component.loadSchedulesInProgress).toBe(false);
    });

    it('should not close the popup or clear pending schedules schedules when not all pending schedules are processed', () => {
      jest
        .spyOn(schedulesApi, 'aiSchedulesPending')
        .mockReturnValue([{ id: '1' } as any, { id: '2' } as any, { id: '3' } as any]);
      jest.spyOn(schedulesApi, 'aiSchedulesCreated').mockReturnValue([{ id: '1' } as any]);
      jest.spyOn(schedulesApi, 'createSchedulesComplete');
      jest.spyOn(component, 'closePopUp');
      component.loadSchedulesInProgress = true;

      component.scheduleProcessing();

      expect(schedulesApi.createSchedulesComplete).not.toHaveBeenCalled();
      expect(toastService.error).not.toHaveBeenCalled();
      expect(component.closePopUp).not.toHaveBeenCalled();
      expect(component.loadSchedulesInProgress).toBe(true);
    });
  });

  describe('onProcessSchedulesClicked - business logic', () => {
    beforeEach(() => {
      createComponent();
      component.aiScheduleReaderComponentRef = {
        instance: { showInProgressSpinner: false },
        destroy: jest.fn(),
      } as any;
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockReturnValue('estimate-456');
      jest.spyOn(schedulesApi, 'createAiDesignationsAndContentList');
    });

    it('should transform schedules into batchSchedules correctly', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 's1',
          name: 'Panel A',
          category: 'Communications' as any,
          drawingId: 'drawing-1',
          designations: [{ id: 'd1', name: 'Des 1', key: 'k1' } as any, { id: 'd2', name: 'Des 2', key: 'k2' } as any],
        } as AISchedule,
      ];

      component.onProcessSchedulesClicked(mockSchedules);

      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        'estimate-456',
        'Estimating:Schedules',
        [
          {
            designations: [
              { id: 'd1', name: 'Des 1', scheduleCategory: 'Communications', key: 'k1' },
              { id: 'd2', name: 'Des 2', scheduleCategory: 'Communications', key: 'k2' },
            ],
            contentList: {
              description: 'Panel A',
              parentId: null,
              entityId: 'estimate-456',
            },
            drawingId: 'drawing-1',
          },
        ]
      );
    });

    it('should set showInProgressSpinner to true before API call', () => {
      component.onProcessSchedulesClicked([]);

      expect(component.aiScheduleReaderComponentRef.instance.showInProgressSpinner).toBe(true);
    });

    it('should handle multiple schedules with multiple designations', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 's1',
          name: 'Panel A',
          category: 'Communications' as any,
          drawingId: 'drawing-1',
          designations: [{ id: 'd1', name: 'Des 1', key: 'k1' } as any],
        } as AISchedule,
        {
          id: 's2',
          name: 'Panel B',
          category: 'FireAlarm' as any,
          drawingId: 'drawing-2',
          designations: [{ id: 'd2', name: 'Des 2', key: 'k2' } as any, { id: 'd3', name: 'Des 3', key: 'k3' } as any],
        } as AISchedule,
      ];

      component.onProcessSchedulesClicked(mockSchedules);

      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        'estimate-456',
        'Estimating:Schedules',
        expect.arrayContaining([
          expect.objectContaining({
            designations: [expect.objectContaining({ scheduleCategory: 'Communications', key: 'k1' })],
            contentList: expect.objectContaining({ description: 'Panel A' }),
            drawingId: 'drawing-1',
          }),
          expect.objectContaining({
            designations: [
              expect.objectContaining({ scheduleCategory: 'FireAlarm', key: 'k2' }),
              expect.objectContaining({ scheduleCategory: 'FireAlarm', key: 'k3' }),
            ],
            contentList: expect.objectContaining({ description: 'Panel B' }),
            drawingId: 'drawing-2',
          }),
        ])
      );
    });

    it('should create ContentList with correct structure for each schedule', () => {
      const mockSchedules: AISchedule[] = [
        {
          id: 's1',
          name: 'Test Schedule',
          category: 'Communications' as any,
          drawingId: 'drawing-1',
          designations: [{ id: 'd1', name: 'Des 1', key: 'k1' } as any],
        } as AISchedule,
      ];

      component.onProcessSchedulesClicked(mockSchedules);

      const callArgs = (schedulesApi.createAiDesignationsAndContentList as jest.Mock).mock.calls[0];
      const batchSchedules = callArgs[2];

      expect(batchSchedules[0].contentList).toEqual({
        description: 'Test Schedule',
        parentId: null,
        entityId: 'estimate-456',
      });
    });
  });

  describe('closePopUp - null safety', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should handle null aiScheduleReaderComponentRef gracefully', () => {
      component.aiScheduleReaderComponentRef = null;
      component.isLoaded.set(true);

      expect(() => component.closePopUp()).not.toThrow();
      expect(component.isLoaded()).toBe(false);
    });

    it('should reset spinner and destroy component when ref exists', () => {
      const mockRef = {
        instance: { showInProgressSpinner: true },
        destroy: jest.fn(),
      };
      component.aiScheduleReaderComponentRef = mockRef as any;
      component.isLoaded.set(true);

      component.closePopUp();

      expect(mockRef.instance.showInProgressSpinner).toBe(false);
      expect(mockRef.destroy).toHaveBeenCalled();
      expect(component.isLoaded()).toBe(false);
    });

    it('should always reset isLoaded signal regardless of component ref', () => {
      component.isLoaded.set(true);
      component.aiScheduleReaderComponentRef = null;

      component.closePopUp();

      expect(component.isLoaded()).toBe(false);
    });

    it('should handle undefined aiScheduleReaderComponentRef gracefully', () => {
      component.aiScheduleReaderComponentRef = undefined as any;
      component.isLoaded.set(true);

      expect(() => component.closePopUp()).not.toThrow();
      expect(component.isLoaded()).toBe(false);
    });
  });

  describe('loadSchedules', () => {
    it('should not call loadSchedules when schedulesLoaded is true', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(true);

      // Act
      createComponent();

      // Assert
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });

    it('should not set loadSchedulesInProgress when schedulesLoaded is true', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(true);

      // Act
      const comp = createComponent();

      // Assert
      expect(comp.loadSchedulesInProgress).toBe(false);
    });

    it('should set loadSchedulesInProgress to true when schedulesLoaded is false', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(false);

      // Act
      const comp = createComponent();

      // Assert
      expect(comp.loadSchedulesInProgress).toBe(true);
    });

    it('should call loadSchedules with only Schedules category when aiTakeoffDesignations is false', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(false);
      sharedGraphicalTakeoffFeatures.aiTakeoffDesignations = signal(false);
      estimatesApi.selectedEstimateId = signal('estimate-123');

      // Act
      createComponent();

      // Assert
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('estimate-123', [['Estimating:Schedules']]);
    });

    it('should call loadSchedules with Schedules and Designations categories when aiTakeoffDesignations is true', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(false);
      sharedGraphicalTakeoffFeatures.aiTakeoffDesignations = signal(true);
      estimatesApi.selectedEstimateId = signal('estimate-123');

      // Act
      createComponent();

      // Assert
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('estimate-123', [
        ['Estimating:Schedules'],
        ['Estimating:Designations'],
      ]);
    });

    it('should use the current selectedEstimateId when calling loadSchedules', () => {
      // Arrange
      schedulesApi.schedulesLoaded = signal(false);
      estimatesApi.selectedEstimateId = signal('my-estimate-id');

      // Act
      createComponent();

      // Assert
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('my-estimate-id', expect.any(Array));
    });
  });

  describe('categories computed signal', () => {
    it('should deduplicate when company categories overlap with trimble categories', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      (autocountApi as any).AISymbolCategories = signal([PatternSymbolCategory.OutletsAndReceptacles]);

      createComponent();

      const ids = component.categories().map((c) => c.id);
      const outletsCount = ids.filter((id) => id === PatternSymbolCategory.OutletsAndReceptacles).length;
      expect(outletsCount).toBe(1);
    });

    it('should prioritize trimble category over company duplicate', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));
      (autocountApi as any).AISymbolCategories = signal([PatternSymbolCategory.OutletsAndReceptacles]);

      createComponent();

      const outlets = component.categories().find((c) => c.id === PatternSymbolCategory.OutletsAndReceptacles);
      expect(outlets.name).toBe('autoCount.categories.OUTLETS_AND_RECEPTACLES');
    });

    it('should include company categories not in trimble defaults', () => {
      (autocountApi as any).AISymbolCategories = signal([PatternSymbolCategory.ConduitsAndRaceways]);

      createComponent();

      const ids = component.categories().map((c) => c.id);
      expect(ids).toContain(PatternSymbolCategory.ConduitsAndRaceways);
    });

    it('should order categories per orderedElectricalAutocountAiCategories for electrical industry', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));

      createComponent();

      const ids = component.categories().map((c) => c.id);
      expect(ids).toEqual([
        PatternSymbolCategory.LightingFixtures,
        PatternSymbolCategory.OutletsAndReceptacles,
        PatternSymbolCategory.SwitchesAndSensors,
        PatternSymbolCategory.MotorsAndControls,
        PatternSymbolCategory.MotorizedAndHvacEquipment,
        PatternSymbolCategory.FireAlarm,
        PatternSymbolCategory.PowerDistributionEquipment,
        PatternSymbolCategory.Communications,
      ]);
    });

    it('should filter to mechanical categories for mechanical industry', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateIndustry').mockReturnValue(Industry.Mechanical);
      (autocountApi as any).AISymbolCategories = signal([PatternSymbolCategory.Pipes, PatternSymbolCategory.Valves]);

      createComponent();

      const ids = component.categories().map((c) => c.id);
      expect(ids).toContain(PatternSymbolCategory.Pipes);
      expect(ids).toContain(PatternSymbolCategory.Valves);
      expect(ids).not.toContain(PatternSymbolCategory.OutletsAndReceptacles);
    });

    it('should order categories per orderedMechanicalSheetMetalAutocountAiCategories for mechanical industry', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateIndustry').mockReturnValue(Industry.Mechanical);
      (autocountApi as any).AISymbolCategories = signal([
        PatternSymbolCategory.Valves,
        PatternSymbolCategory.Pipes,
        PatternSymbolCategory.Ducts,
      ]);

      createComponent();

      const ids = component.categories().map((c) => c.id);
      expect(ids).toEqual([PatternSymbolCategory.Pipes, PatternSymbolCategory.Ducts, PatternSymbolCategory.Valves]);
    });

    it('should return empty when no trimble or company categories match the industry', () => {
      createComponent();

      expect(component.categories()).toEqual([]);
    });

    it('should exclude electrical categories when industry is mechanical', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateIndustry').mockReturnValue(Industry.Mechanical);
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffReceptacles').mockImplementation(signal(true));
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffAll').mockImplementation(signal(true));

      createComponent();

      const ids = component.categories().map((c) => c.id);
      expect(ids).not.toContain(PatternSymbolCategory.OutletsAndReceptacles);
      expect(ids).not.toContain(PatternSymbolCategory.LightingFixtures);
    });
  });

  describe('onProcessSchedulesClicked - dialog path', () => {
    beforeEach(() => {
      createComponent();
      component.aiScheduleReaderComponentRef = {
        instance: { showInProgressSpinner: false },
        destroy: jest.fn(),
      } as any;
    });

    it('should call createSchedulesAndContentList with Estimating:Schedules directly when aiTakeoffDesignations is false', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(false));
      const schedules: AISchedule[] = [{ id: 's1', name: 'Panel A', designations: [], drawingId: 'd1' } as any];

      // Act
      component.onProcessSchedulesClicked(schedules);

      // Assert
      expect(dialogService.customDialogWithMultipleResults).not.toHaveBeenCalled();
      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        'default-estimate-id',
        'Estimating:Schedules',
        expect.any(Array)
      );
    });

    it('should open dialog when aiTakeoffDesignations is true', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));

      // Act
      component.onProcessSchedulesClicked([]);

      // Assert
      expect(dialogService.customDialogWithMultipleResults).toHaveBeenCalledTimes(1);
    });

    it('should call createSchedulesAndContentList with Estimating:Designations when dialog result is Primary', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      const afterClosed$ = new Subject<MEPDialogResult>();
      (dialogService.customDialogWithMultipleResults as jest.Mock).mockReturnValue({ afterClosed$: afterClosed$.asObservable() });
      const schedules: AISchedule[] = [{ id: 's1', name: 'Panel A', designations: [], drawingId: 'd1' } as any];

      // Act
      component.onProcessSchedulesClicked(schedules);
      afterClosed$.next(MEPDialogResult.Primary);

      // Assert
      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        'default-estimate-id',
        'Estimating:Designations',
        expect.any(Array)
      );
      expect(component.aiScheduleReaderComponentRef!.instance.showInProgressSpinner).toBe(true);
    });

    it('should call createSchedulesAndContentList with Estimating:Schedules when dialog result is Outline', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      const afterClosed$ = new Subject<MEPDialogResult>();
      (dialogService.customDialogWithMultipleResults as jest.Mock).mockReturnValue({ afterClosed$: afterClosed$.asObservable() });
      const schedules: AISchedule[] = [{ id: 's1', name: 'Panel A', designations: [], drawingId: 'd1' } as any];

      // Act
      component.onProcessSchedulesClicked(schedules);
      afterClosed$.next(MEPDialogResult.Outline);

      // Assert
      expect(schedulesApi.createAiDesignationsAndContentList).toHaveBeenCalledWith(
        'default-estimate-id',
        'Estimating:Schedules',
        expect.any(Array)
      );
      expect(component.aiScheduleReaderComponentRef!.instance.showInProgressSpinner).toBe(true);
    });

    it('should not call createSchedulesAndContentList when dialog is cancelled', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      const afterClosed$ = new Subject<MEPDialogResult>();
      (dialogService.customDialogWithMultipleResults as jest.Mock).mockReturnValue({ afterClosed$: afterClosed$.asObservable() });
      const schedules: AISchedule[] = [{ id: 's1', name: 'Panel A', designations: [], drawingId: 'd1' } as any];

      // Act
      component.onProcessSchedulesClicked(schedules);
      afterClosed$.next(MEPDialogResult.Cancel);

      // Assert
      expect(schedulesApi.createAiDesignationsAndContentList).not.toHaveBeenCalled();
    });

    it('should not call createSchedulesAndContentList when dialog emits Secondary', () => {
      // Arrange
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'aiTakeoffDesignations').mockImplementation(signal(true));
      const afterClosed$ = new Subject<MEPDialogResult>();
      (dialogService.customDialogWithMultipleResults as jest.Mock).mockReturnValue({ afterClosed$: afterClosed$.asObservable() });
      const schedules: AISchedule[] = [{ id: 's1', name: 'Panel A', designations: [], drawingId: 'd1' } as any];

      // Act
      component.onProcessSchedulesClicked(schedules);
      afterClosed$.next(MEPDialogResult.Secondary);

      // Assert
      expect(schedulesApi.createAiDesignationsAndContentList).not.toHaveBeenCalled();
    });
  });
});
