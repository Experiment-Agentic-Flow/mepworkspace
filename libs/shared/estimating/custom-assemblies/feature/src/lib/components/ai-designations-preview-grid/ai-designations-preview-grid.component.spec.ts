import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { AiDesignationsPreviewGridConfig } from './configuration/ai-designations-preview-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, signal } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from './ai-designations-preview-grid.component';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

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
  let aiDesignationsFacade: AiDesignationsFacade;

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

   
    aiDesignationsFacade = MockService(AiDesignationsFacade);

    aiDesignationsPreviewGridConfig = MockService(AiDesignationsPreviewGridConfig, {
      getGridOptions: () => mockGridOptions,
    });
   
    await TestBed.configureTestingModule({
      imports: [AiDesignationsPreviewGridComponent],
      providers: [
        { provide: AiDesignationsPreviewGridConfig, useFactory: () => aiDesignationsPreviewGridConfig },     
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade }, 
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
    it('should call aiDesignationsFacade.aiDesignationsDescriptionChanged with correct parameters', () => {
      initializeComponent();
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      jest.spyOn(aiDesignationsFacade, 'aiDesignationsDescriptionChanged').mockReturnValue();

      const change = {
        key: 'designation-1',
        data: { description: 'New Description' },
      };
      component.schedule = signal({ id: 'schedule-1' }) as any;
      const event = { changes: [change], cancel: false };

      component.onSaving(event);

      expect(aiDesignationsFacade.aiDesignationsDescriptionChanged).toHaveBeenCalledWith(
        'schedule-1',
        'designation-1',
        'New Description'
      );
    });
    it('should not call aiDesignationsFacade.aiDesignationsDescriptionChanged if change is empty', () => {
      initializeComponent();
      const aiDesignationsFacade = TestBed.inject(AiDesignationsFacade);
      jest.spyOn(aiDesignationsFacade, 'aiDesignationsDescriptionChanged');

      const event = { changes: [], cancel: false };

      component.onSaving(event);

      expect(aiDesignationsFacade.aiDesignationsDescriptionChanged).not.toHaveBeenCalled();
    });

  });

   
});
