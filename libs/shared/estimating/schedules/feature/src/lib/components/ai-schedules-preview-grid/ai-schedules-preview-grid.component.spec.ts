import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridComponent, MEPGridOptions, SharedUserInterfaceMepGridModule  } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { AiSchedulesPreviewGridConfig } from './configuration/ai-schedules-preview-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, signal, provideZoneChangeDetection } from '@angular/core';
import { AiSchedulesPreviewGridComponent } from './ai-schedules-preview-grid.component';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';


@Directive({
  selector: '[mepSpinner]',
  standalone: true,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AiSchedulesPreviewGridComponent', () => {
  let fixture: ComponentFixture<AiSchedulesPreviewGridComponent>;
  let component: AiSchedulesPreviewGridComponent;
  let aiDesignationsPreviewGridConfig: AiSchedulesPreviewGridConfig;
  let schedulesFacade: SchedulesFacade;

  beforeEach(async () => {
    const mockGridOptions = {
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      editing: {
        mode: 'cell',
      },
      columnAutoWidth: false,
      toolbarOptions: {
        visible: false,
        items: [],
        reorderItems: { isVisible: signal(true) },
      } as any,
      stateStoring: { enabled: true },
    } as MEPGridOptions;

    schedulesFacade = MockService(SchedulesFacade);

    aiDesignationsPreviewGridConfig = MockService(AiSchedulesPreviewGridConfig, {
      getGridOptions: () => mockGridOptions,
    });

    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesPreviewGridComponent, 
        MockModule(SharedUserInterfaceMepGridModule),
        MepSpinnerDirectiveStub,
      ],
      providers: [
        { provide: AiSchedulesPreviewGridConfig, useFactory: () => aiDesignationsPreviewGridConfig },
        { provide: SchedulesFacade, useValue: schedulesFacade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(AiSchedulesPreviewGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initializeComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call setupGridOptions and set designations to an empty array if no designations passed in the input', () => {
      initializeComponent();
      jest.spyOn(component, 'setupGridOptions').mockReturnValue();

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual([]);
      expect(component.setupGridOptions).toHaveBeenCalled();
    });
  });

  describe('setupGridOptions', () => {
    it('should set the grid options with the correct columns and options', () => {
      initializeComponent();

      component.setupGridOptions();

      expect(component.gridOptions.columnAutoWidth).toBe(false);
    });
  });

  describe('onSaving', () => {
    it('should call SchedulesFacade.aiDesignationsKeyChanged with correct parameters', () => {
      initializeComponent();
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(schedulesFacade, 'aiDesignationsKeyChanged').mockReturnValue();

      const change = {
        key: 'designation-1',
        data: { key: 'New Key' },
      };
      component.schedule = signal({ id: 'schedule-1' }) as any;
      const event = { changes: [change], cancel: false };

      component.onSaving(event);

      expect(schedulesFacade.aiDesignationsKeyChanged).toHaveBeenCalledWith(
        'schedule-1',
        'designation-1',
        'New Key'
      );
    });
    it('should call SchedulesFacade.aiDesignationsDescriptionChanged with correct parameters', () => {
      initializeComponent();
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(schedulesFacade, 'aiDesignationsDescriptionChanged').mockReturnValue();

      const change = {
        key: 'designation-1',
        data: { description: 'New Description' },
      };
      component.schedule = signal({ id: 'schedule-1' }) as any;
      const event = { changes: [change], cancel: false };

      component.onSaving(event);

      expect(schedulesFacade.aiDesignationsDescriptionChanged).toHaveBeenCalledWith(
        'schedule-1',
        'designation-1',
        'New Description'
      );
    });
    it('should not call SchedulesFacade.aiDesignationsKeyChanged if change is empty', () => {
      initializeComponent();
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(schedulesFacade, 'aiDesignationsKeyChanged');

      const event = { changes: [], cancel: false };

      component.onSaving(event);

      expect(schedulesFacade.aiDesignationsKeyChanged).not.toHaveBeenCalled();
    });
    it('should not call SchedulesFacade.aiDesignationsDescriptionChanged if change is empty', () => {
      initializeComponent();
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(schedulesFacade, 'aiDesignationsDescriptionChanged');

      const event = { changes: [], cancel: false };

      component.onSaving(event);

      expect(schedulesFacade.aiDesignationsDescriptionChanged).not.toHaveBeenCalled();
    });
  });
});
