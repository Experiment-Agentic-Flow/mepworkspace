import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { AiDesignationsPreviewGridConfig } from './configuration/ai-designations-preview-grid-config';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, signal } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from './ai-designations-preview-grid.component';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';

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

   

    aiDesignationsPreviewGridConfig = MockService(AiDesignationsPreviewGridConfig, {
      getGridOptions: () => mockGridOptions,
    });
   
    await TestBed.configureTestingModule({
      imports: [AiDesignationsPreviewGridComponent],
      providers: [
        { provide: AiDesignationsPreviewGridConfig, useFactory: () => aiDesignationsPreviewGridConfig },      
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

    it('should set designations to the passed in list of set', () => {
      initializeComponent();
      jest.spyOn(component, 'setupGridOptions').mockReturnValue();
      fixture.componentRef.setInput('designations', [
        { id: '1', description: 'Designation 1' }
      ]);
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toEqual([
        { id: '1', description: 'Designation 1' }
      ]);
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

   
});
