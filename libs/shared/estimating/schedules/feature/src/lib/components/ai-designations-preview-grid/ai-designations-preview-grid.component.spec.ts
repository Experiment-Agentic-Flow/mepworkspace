import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { AiDesignationsPreviewGridConfig } from './configuration/ai-designations-preview-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, signal } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from './ai-designations-preview-grid.component';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';

@Directive({
  selector: '[mepSpinner]',
  standalone: true,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AiDesignationsPreviewGridComponent', () => {
  let fixture: ComponentFixture<AiDesignationsPreviewGridComponent>;
  let component: AiDesignationsPreviewGridComponent;
  let aiDesignationsPreviewGridConfig: AiDesignationsPreviewGridConfig;
  let SchedulesFacade: SchedulesFacade;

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

    SchedulesFacade = MockService(SchedulesFacade);

    aiDesignationsPreviewGridConfig = MockService(AiDesignationsPreviewGridConfig, {
      getGridOptions: () => mockGridOptions,
    });

    await TestBed.configureTestingModule({
      imports: [AiDesignationsPreviewGridComponent],
      providers: [
        { provide: AiDesignationsPreviewGridConfig, useFactory: () => aiDesignationsPreviewGridConfig },
        { provide: SchedulesFacade, useValue: SchedulesFacade },
      ],
    }).compileComponents();
    TestBed.overrideComponent(AiDesignationsPreviewGridComponent, {
      set: {
        imports: [MepSpinnerDirectiveStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initializeComponent() {
    fixture = TestBed.createComponent(AiDesignationsPreviewGridComponent);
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
    it('should call SchedulesFacade.aiDesignationsDescriptionChanged with correct parameters', () => {
      initializeComponent();
      const SchedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(SchedulesFacade, 'aiDesignationsDescriptionChanged').mockReturnValue();

      const change = {
        key: 'designation-1',
        data: { description: 'New Description' },
      };
      component.schedule = signal({ id: 'schedule-1' }) as any;
      const event = { changes: [change], cancel: false };

      component.onSaving(event);

      expect(SchedulesFacade.aiDesignationsDescriptionChanged).toHaveBeenCalledWith(
        'schedule-1',
        'designation-1',
        'New Description'
      );
    });
    it('should not call SchedulesFacade.aiDesignationsDescriptionChanged if change is empty', () => {
      initializeComponent();
      const SchedulesFacade = TestBed.inject(SchedulesFacade);
      jest.spyOn(SchedulesFacade, 'aiDesignationsDescriptionChanged');

      const event = { changes: [], cancel: false };

      component.onSaving(event);

      expect(SchedulesFacade.aiDesignationsDescriptionChanged).not.toHaveBeenCalled();
    });
  });
});
