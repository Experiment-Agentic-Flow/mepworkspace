import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiSchedulesPreviewPanelItemComponent } from './ai-schedules-preview-panel-item.component';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { of } from 'rxjs';
import { Component, Directive, Input, TemplateRef, ViewContainerRef, signal, provideZoneChangeDetection } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

// --- Mocks ---

// 1. Mock the Child Component to avoid dependencies and isolation issues
@Component({
  selector: 'mep-ai-schedules-preview-grid',
  template: '',
  standalone: true
})
class MockAiSchedulesPreviewGridComponent {
  @Input() schedule: any;
}

// 2. Mock TranslocoDirective so *transloco renders its embedded view synchronously
@Directive({
  selector: '[transloco]',
  standalone: true,
})
class MockTranslocoDirective {
  @Input() transloco: string;
  @Input() translocoRead: string;

  constructor(templateRef: TemplateRef<any>, viewContainerRef: ViewContainerRef) {
    viewContainerRef.createEmbeddedView(templateRef, { $implicit: (key: string) => key });
  }
}

// 3. Mock Service Data
const mockSchedule: AISchedule = {
  id: 'schedule-123',
  name: 'Test Schedule',
  category: ScheduleCategory.Communications,
} as any;

describe('AiSchedulesPreviewPanelItemComponent', () => {
  let component: AiSchedulesPreviewPanelItemComponent;
  let fixture: ComponentFixture<AiSchedulesPreviewPanelItemComponent>;
  let mockSchedulesFacade: jest.Mocked<SchedulesFacade>;
  let mockTranslations: any;
  let translocoServiceMock: TranslocoService;
  let estimateApi: EstimatesApi;
  let featureFlagsApiMock: FeatureFlagsApi;

  beforeEach(async () => {
   translocoServiceMock = <any>{
      selectTranslateObject: jest.fn().mockImplementation((key: string) => {
        return of(mockTranslations);
      }),
      config: {
        reRenderOnLangChange: true,
        defaultLang: 'en'
      },
      langChanges$: of('en'), 
      translate: jest.fn().mockReturnValue('mock-value')
    };

    mockTranslations = {
      "Communications": "Communications",
      "ConduitsAndRaceways": "Conduits and Raceways",
      "ControlsAndSensors": "Controls and Sensors",
      "Fittings": "Fittings",
      "GrillesAndDiffusers": "Grilles and Diffusers",
      "Pumps": "Pumps",
      "Security": "Security",
      "SwitchesAndSensors": "Switches and Sensors",
      "TanksAndStorage": "Tanks and Storage",
      "TerminalUnits": "Terminal Units",
      "TrapsAndDrains": "Traps and Drains",
      "Valves": "Valves",
      "VentsAndLouvers": "Vents and Louvers",
      "HeatExchangers": "Heat Exchangers",
      "HvacSystems": "HVAC Systems",
      "Dampers": "Dampers",
      "Ductwork": "Ductwork",
      "ExpansionTanks": "Expansion Tanks",
      "FansAndBlowers": "Fans and Blowers",
      "Filters": "Filters",
      "FireAlarm": "Fire Alarm",
      "FireProtectionSystems": "Fire Protection Systems",
      "Insulation": "Insulation",
      "ScheduleLightingFixtures": "Lighting Fixtures",
      "MechanicalEquipment": "Mechanical Equipment",
      "Meters": "Meters",
      "MotorizedAndHVACEquipment": "Motorized and HVAC Equipment",
      "MotorsAndControls": "Motors and Controls",
      "OutletsAndReceptacles": "Outlets and Receptacles",
      "PipingSystems": "Piping Systems",
      "PlumbingFixtures": "Plumbing Fixtures",
      "PowerDistributionEquipment": "Power Distribution Equipment",
    };

    mockSchedulesFacade = {
      updateScheduleCategory: jest.fn(),
    } as unknown as jest.Mocked<SchedulesFacade>;

    estimateApi = {
      selectedEstimateIndustry: signal(Industry.Electrical),
    } as unknown as EstimatesApi;

    featureFlagsApiMock = {
      getFlagStatus: () => signal(false),
    } as unknown as FeatureFlagsApi;

    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesPreviewPanelItemComponent, // Import the standalone component
        NgSelectModule,
        FormsModule
      ],
      providers: [
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: SchedulesFacade, useValue: mockSchedulesFacade },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        provideZoneChangeDetection()
      ]
    })
    .overrideComponent(AiSchedulesPreviewPanelItemComponent, {
      // Replace the real child component with the mock
      remove: { imports: [ require('../ai-schedules-preview-grid/ai-schedules-preview-grid.component').AiSchedulesPreviewGridComponent, TranslocoDirective ] }, 
      add: { imports: [ MockAiSchedulesPreviewGridComponent, MockTranslocoDirective ] } 
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.componentRef.setInput('currentSchedule', mockSchedule);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Initialization (ngOnInit)', () => {
    it('should load translations and populate translatedScheduleCategories', () => {
      // Trigger ngOnInit
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.detectChanges();

      expect(translocoServiceMock.selectTranslateObject).toHaveBeenCalledWith('schedules.scheduleCategories');
      
      // We expect the list to be populated based on the Enum keys
      // Note: This assertion depends on Object.values(ScheduleCategory) returning the keys we mocked in the spy
      expect(component.translatedScheduleCategories.length).toBeGreaterThan(0);
    });

    it('should prepend Uncategorized to translatedScheduleCategories when showScheduleCategories is false and designationLinkAutocount is true', () => {
      // Arrange
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      mockTranslations['Uncategorized'] = 'Uncategorized';
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.componentRef.setInput('showScheduleCategories', false);

      // Act
      fixture.detectChanges();

      // Assert
      expect(component.translatedScheduleCategories[0]).toEqual({
        key: ScheduleCategory.Uncategorized,
        value: 'Uncategorized',
      });
    });

   describe('translate scheduled categories and sort', () => {
    it('should create a list of translated schedule categories based on industry', () => {
      estimateApi.selectedEstimateIndustry = signal(Industry.Electrical);
     
      component.ngOnInit();
      
      expect(translocoServiceMock.selectTranslateObject).toHaveBeenCalledWith('schedules.scheduleCategories');
      expect(component.translatedScheduleCategories).toEqual([
        { key: 'OutletsAndReceptacles', value: 'Outlets and Receptacles' },
        { key: 'SwitchesAndSensors', value: 'Switches and Sensors' },
        { key: 'ScheduleLightingFixtures', value: 'Lighting Fixtures' },
        { key: 'FireAlarm', value: 'Fire Alarm' },
        { key: 'Security', value: 'Security' }, 
        { key: 'Communications', value: 'Communications' },
        { key: 'MotorsAndControls', value: 'Motors and Controls' },
        { key: 'MotorizedAndHVACEquipment', value: 'Motorized and HVAC Equipment' },
        { key: 'PowerDistributionEquipment', value: 'Power Distribution Equipment' },
        { key: 'ConduitsAndRaceways', value: 'Conduits and Raceways' },
      ]);
    });
  });
  });

  describe('Signals & Effects', () => {
    it('should update currentScheduleCategory when currentSchedule signal changes', () => {
      // 1. Set initial signal
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.detectChanges(); // Run effects

      // Expect translation to have been called for the current category
      expect(translocoServiceMock.translate).toHaveBeenCalledWith(`schedules.scheduleCategories.${mockSchedule.category}`);
      expect(component.currentScheduleCategory).toEqual({
        key: mockSchedule.category,
        value: 'mock-value'
      });

      // 2. Change signal input (simulate parent changing binding)
      const newSchedule = { ...mockSchedule, category: null };
      fixture.componentRef.setInput('currentSchedule', newSchedule);
      fixture.detectChanges(); // Run effects again

      expect(component.currentScheduleCategory).toBeNull();
    });

    it('should set currentScheduleCategory to Uncategorized when schedule has no category, showScheduleCategories is false, and designationLinkAutocount is true', () => {
      // Arrange
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      const scheduleWithNoCategory = { ...mockSchedule, category: null };
      fixture.componentRef.setInput('currentSchedule', scheduleWithNoCategory);
      fixture.componentRef.setInput('showScheduleCategories', false);

      // Act
      fixture.detectChanges();

      // Assert
      expect(component.currentScheduleCategory).toEqual({
        key: ScheduleCategory.Uncategorized,
        value: 'mock-value',
      });
    });

    it('should call updateScheduleCategory with Uncategorized when schedule has no category and designationLinkAutocount is true', () => {
      // Arrange
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      const scheduleWithNoCategory = { ...mockSchedule, category: null };
      fixture.componentRef.setInput('currentSchedule', scheduleWithNoCategory);
      fixture.componentRef.setInput('showScheduleCategories', false);

      // Act
      fixture.detectChanges();

      // Assert
      expect(mockSchedulesFacade.updateScheduleCategory).toHaveBeenCalledWith(
        mockSchedule.id,
        ScheduleCategory.Uncategorized,
      );
    });

    it('should not call updateScheduleCategory when schedule has no id even if category is null and designationLinkAutocount is true', () => {
      // Arrange
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      const scheduleWithNoId = { ...mockSchedule, id: null, category: null };
      fixture.componentRef.setInput('currentSchedule', scheduleWithNoId);
      fixture.componentRef.setInput('showScheduleCategories', false);

      // Act
      fixture.detectChanges();

      // Assert
      expect(mockSchedulesFacade.updateScheduleCategory).not.toHaveBeenCalled();
    });
  });

  describe('category dropdown visibility', () => {
    it('should hide the category section when showScheduleCategories is false and designationLinkAutocount is false', () => {
      featureFlagsApiMock.getFlagStatus = () => signal(false);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.componentRef.setInput('showScheduleCategories', false);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.category-name')).toBeNull();
    });

    it('should show the category section when showScheduleCategories is true and designationLinkAutocount is false', () => {
      featureFlagsApiMock.getFlagStatus = () => signal(false);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.componentRef.setInput('showScheduleCategories', true);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.category-name')).not.toBeNull();
    });

    it('should show the category section when showScheduleCategories is false and designationLinkAutocount is true', () => {
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.componentRef.setInput('showScheduleCategories', false);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.category-name')).not.toBeNull();
    });

    it('should show the category section when both showScheduleCategories and designationLinkAutocount are true', () => {
      featureFlagsApiMock.getFlagStatus = () => signal(true);
      fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.componentRef.setInput('showScheduleCategories', true);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.category-name')).not.toBeNull();
    });
  });

  describe('Interactions', () => {
    it('should call facade.updateScheduleCategory on category change', () => {
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.detectChanges();

      const selectedCategory = { key: ScheduleCategory.Ductwork, value: 'Ductwork' };
      
      // Trigger the method bound to (change)
      component.onCategoryChange(selectedCategory as any);

      expect(mockSchedulesFacade.updateScheduleCategory).toHaveBeenCalledWith(
        mockSchedule.id,
        selectedCategory.key
      );
    });
  });
});