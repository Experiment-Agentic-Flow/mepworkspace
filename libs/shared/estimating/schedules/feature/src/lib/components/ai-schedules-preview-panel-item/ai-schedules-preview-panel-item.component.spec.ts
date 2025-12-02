import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiSchedulesPreviewPanelItemComponent } from './ai-schedules-preview-panel-item.component';
import { TranslocoService } from '@jsverse/transloco';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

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

// 3. Mock Service Data
const mockSchedule: AISchedule = {
  id: 'schedule-123',
  name: 'Test Schedule',
  category: ScheduleCategory.communications,
} as any;

describe('AiSchedulesPreviewPanelItemComponent', () => {
  let component: AiSchedulesPreviewPanelItemComponent;
  let fixture: ComponentFixture<AiSchedulesPreviewPanelItemComponent>;
  let mockSchedulesFacade: jest.Mocked<SchedulesFacade>;
   let mockTranslations: any;
  let translocoServiceMock: TranslocoService;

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
      "communications": "Communications",
      "conduitsAndRaceways": "Conduits and Raceways",
      "controlsAndSensors": "Controls and Sensors",
      "fittings": "Fittings",
      "grillesAndDiffusers": "Grilles and Diffusers",
      "pumps": "Pumps",
      "security": "Security",
      "switchesAndSensors": "Switches and Sensors",
      "tanksAndStorage": "Tanks and Storage",
      "terminalUnits": "Terminal Units",
      "trapsAndDrains": "Traps and Drains",
      "valves": "Valves",
      "ventsAndLouvers": "Vents and Louvers",
      "heatExchangers": "Heat Exchangers",
      "hvacSystems": "HVAC Systems",
      "dampers": "Dampers",
      "ductwork": "Ductwork",
      "expansionTanks": "Expansion Tanks",
      "fansAndBlowers": "Fans and Blowers",
      "filters": "Filters",
      "fireAlarm": "Fire Alarm",
      "fireProtectionSystems": "Fire Protection Systems",
      "insulation": "Insulation",
      "lightingFixtures": "Lighting Fixtures",
      "mechanicalEquipment": "Mechanical Equipment",
      "meters": "Meters",
      "motorizedAndHVACEquipment": "Motorized and HVAC Equipment",
      "motorsAndControls": "Motors and Controls",
      "outletsAndReceptacles": "Outlets and Receptacles",
      "pipingSystems": "Piping Systems",
      "plumbingFixtures": "Plumbing Fixtures",
      "powerDistributionEquipment": "Power Distribution Equipment",
    };

    mockSchedulesFacade = {
      updateScheduleCategory: jest.fn(),
    } as unknown as jest.Mocked<SchedulesFacade>;

    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesPreviewPanelItemComponent, // Import the standalone component
        NgSelectModule,
        FormsModule
      ],
      providers: [
        { provide: TranslocoService, useValue: translocoServiceMock },
        { provide: SchedulesFacade, useValue: mockSchedulesFacade },
      ]
    })
    .overrideComponent(AiSchedulesPreviewPanelItemComponent, {
      // Replace the real child component with the mock
      remove: { imports: [ require('../ai-schedules-preview-grid/ai-schedules-preview-grid.component').AiSchedulesPreviewGridComponent ] }, 
      add: { imports: [ MockAiSchedulesPreviewGridComponent ] } 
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

   describe('translate scheduled categories and sort', () => {
    it('should create a list of translated schedule categories', () => {
     
      component.ngOnInit();
      
      expect(translocoServiceMock.selectTranslateObject).toHaveBeenCalledWith('schedules.scheduleCategories');
      expect(component.translatedScheduleCategories).toEqual([
        { key: 'communications', value: 'Communications' },
        { key: 'conduitsAndRaceways', value: 'Conduits and Raceways' },
        { key: 'controlsAndSensors', value: 'Controls and Sensors' },
        { key: 'dampers', value: 'Dampers' },
        { key: 'ductwork', value: 'Ductwork' },
        { key: 'expansionTanks', value: 'Expansion Tanks' },
        { key: 'fansAndBlowers', value: 'Fans and Blowers' },
        { key: 'filters', value: 'Filters' },
        { key: 'fireAlarm', value: 'Fire Alarm' },
        { key: 'fireProtectionSystems', value: 'Fire Protection Systems' },
        { key: 'fittings', value: 'Fittings' },
        { key: 'grillesAndDiffusers', value: 'Grilles and Diffusers' },
        { key: 'heatExchangers', value: 'Heat Exchangers' },
        { key: 'hvacSystems', value: 'HVAC Systems' },
        { key: 'insulation', value: 'Insulation' },
        { key: 'lightingFixtures', value: 'Lighting Fixtures' },
        { key: 'mechanicalEquipment', value: 'Mechanical Equipment' },  
        { key: 'meters', value: 'Meters' },
        { key: 'motorizedAndHVACEquipment', value: 'Motorized and HVAC Equipment' },
        { key: 'motorsAndControls', value: 'Motors and Controls' },
        { key: 'outletsAndReceptacles', value: 'Outlets and Receptacles' },
        { key: 'pipingSystems', value: 'Piping Systems' },
        { key: 'plumbingFixtures', value: 'Plumbing Fixtures' },
        { key: 'powerDistributionEquipment', value: 'Power Distribution Equipment' },
        { key: 'pumps', value: 'Pumps' },
        { key: 'security', value: 'Security' }, 
        { key: 'switchesAndSensors', value: 'Switches and Sensors' },
        { key: 'tanksAndStorage', value: 'Tanks and Storage' }, 
        { key: 'terminalUnits', value: 'Terminal Units' },
        { key: 'trapsAndDrains', value: 'Traps and Drains' },
        { key: 'valves', value: 'Valves' },
        { key: 'ventsAndLouvers', value: 'Vents and Louvers' },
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
  });

  describe('Interactions', () => {
    it('should call facade.updateScheduleCategory on category change', () => {
      fixture.componentRef.setInput('currentSchedule', mockSchedule);
      fixture.detectChanges();

      const selectedCategory = { key: ScheduleCategory.ductwork, value: 'Ductwork' };
      
      // Trigger the method bound to (change)
      component.onCategoryChange(selectedCategory as any);

      expect(mockSchedulesFacade.updateScheduleCategory).toHaveBeenCalledWith(
        mockSchedule.id,
        selectedCategory.key
      );
    });
  });
});