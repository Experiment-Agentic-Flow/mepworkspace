import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, Directive, EventEmitter, Input, OnInit, Output, signal, TemplateRef, ViewContainerRef, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AiSchedulesPreviewPanelItemComponent } from './ai-schedules-preview-panel-item.component';
import { By } from '@angular/platform-browser';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { featureScopeName } from '../../transloco.scope';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  // Use the selector from your HTML
  selector: 'mep-ai-schedules-preview-grid', 
  template: '',
  standalone: true
})
class MockAiSchedulesPreviewGridComponent {
  @Input() schedule: any; // Input required by the template
}


@Component({
  selector: 'ng-select',
  template: '',
  standalone: true
})
class MockNgSelectComponent {
  // Inputs required by the template
  @Input() items: any;
  @Input() bindLabel: any;
  @Input() multiple: any;
  @Input() clearable: any;
  @Input() searchable: any;
  @Input() placeholder: any;
  @Input() ngModel: any;
  
  // Output required by the template
  @Output() change = new EventEmitter<any>();
}

@Directive({
  selector: '[transloco]',
  standalone: true
})
class MockTranslocoDirective implements OnInit {
  // The @Input for the binding itself, although not used for rendering here
  @Input('transloco') translocoBinding: string;

  @Input('translocoRead') translocoRead: string; 

  constructor(
    private vcr: ViewContainerRef, 
    private tRef: TemplateRef<any>
  ) {}

  ngOnInit() {
    // Explicitly render the embedded template immediately.
    // The context object MUST provide the 't' function used in the template.
    this.vcr.createEmbeddedView(this.tRef, {
      t: (key: string) => `MOCK_T_${key}` // Provides a mock translation function
    });
  }
}


describe('AiSchedulesPreviewPanelItemComponent   ', () => {
  let component: AiSchedulesPreviewPanelItemComponent;
  let fixture: ComponentFixture<AiSchedulesPreviewPanelItemComponent>;
  let schedulesFacade: SchedulesFacade;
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

    schedulesFacade = MockService(SchedulesFacade, {
     updateScheduleCategory: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesPreviewPanelItemComponent,
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        FormsModule,
        MockModule(ScrollingModule),
        MockTranslocoDirective,
        CommonModule,
        MockAiSchedulesPreviewGridComponent
      ],
      providers: [
        { TranslocoService, useValue: translocoServiceMock },
        { provide: SchedulesFacade, useValue: schedulesFacade },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    })  
    .overrideComponent(AiSchedulesPreviewPanelItemComponent, {
      remove: { 
         imports: [
          MockNgSelectComponent, 
          TranslocoDirective,
          AiSchedulesPreviewGridComponent,
          NgSelectComponent
        ] 
      },
      add: { 
       imports: [
        MockNgSelectComponent, 
        MockTranslocoDirective,
        MockAiSchedulesPreviewGridComponent
      ] 
      }
    })
    // Call 2: Handle Providers (Set) - Must be separate!
    .overrideComponent(AiSchedulesPreviewPanelItemComponent, {
      set: {
        providers: [
          { provide: TranslocoService, useValue: translocoServiceMock }
        ]
      }
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function initComponent() {
    fixture = TestBed.createComponent(AiSchedulesPreviewPanelItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(initComponent()).toBeTruthy();
  });

  describe('translate scheduled categories and sort', () => {
    it('should create a list of translated schedule categories', () => {
      initComponent();
     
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


  describe('On Selected Drawing change', () => {
    it('should show the schedule grid and Schedule name', () => {
      initComponent(); 
      fixture.componentRef.setInput('currentSchedule', {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      });     
      fixture.detectChanges();

      const previewPanel = fixture.debugElement.query(By.css('#ai-designations-preview-panel-item-1'));

      expect(previewPanel).toBeTruthy();
    });
    
  });

   describe('showScheduleCategories ', () => {
    it('should show the Category if showScheduleCategories is true', () => {
      initComponent(); 
      fixture.componentRef.setInput('showScheduleCategories', true);
      fixture.componentRef.setInput('currentSchedule', {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      });     
      fixture.detectChanges();

      const categoryLabel = fixture.debugElement.query(By.css('.category-name'));
      const categoryDropDown = fixture.debugElement.query(By.css('#scheduleCategorySelect-1'));

      expect(categoryLabel).toBeTruthy();
      expect(categoryDropDown).toBeTruthy();
    });

    it('should show the Category if showScheduleCategories is false', () => {
      initComponent(); 
      fixture.componentRef.setInput('showScheduleCategories', false);
      fixture.componentRef.setInput('currentSchedule', {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      });     
      fixture.detectChanges();

      const categoryLabel = fixture.debugElement.query(By.css('.category-name'));
      const categoryDropDown = fixture.debugElement.query(By.css('#scheduleCategorySelect-1'));
      expect(categoryLabel).toBeFalsy();
      expect(categoryDropDown).toBeFalsy();
    });
    
  });

  describe('currentScheduleCategory ', () => {
    it('should show the schedule grid and Schedule name', () => {
      initComponent(); 
      fixture.componentRef.setInput('currentSchedule', {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      });     
      fixture.detectChanges();

      const previewPanel = fixture.debugElement.query(By.css('#ai-designations-preview-panel-item-1'));

      expect(previewPanel).toBeTruthy();
    });
    
  });

  describe('onCategoryChange', () => {
    it('should call schedulesFacade.updateScheduleCategory with correct parameters', () => {
      initComponent();
      fixture.componentRef.setInput('currentSchedule', {id: 'schedule-123', name: 'Test Schedule', drawingId: 'drawing-123', designations: []});     
      fixture.detectChanges();
      const mockNewCategory = ScheduleCategory.controlsAndSensors;  

      component.onCategoryChange({ key: mockNewCategory, value: 'Controls and Sensors' });

      expect(schedulesFacade.updateScheduleCategory).toHaveBeenCalledWith('schedule-123', mockNewCategory);
    });
  }); 
});
