import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TemplateSelectorComponent } from './template-selector.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { of, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';
import {
  Template,
  TemplateOptions,
} from '@hcworkspace/livecount/models/model';

describe('TemplateSelectorComponent', () => {
  let component: TemplateSelectorComponent;
  let fixture: ComponentFixture<TemplateSelectorComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  let translocoService: jest.Mocked<TranslocoService>;
  let mepToastService: jest.Mocked<Partial<MepToastService>>;

  const addModelDialogServiceMock = {
    templateEdited$: new Subject<boolean>(),
    selectedTemplate$: new Subject<Template>(),
    setSelectedTemplate: jest.fn(),
    getCurrentSelectedData: jest.fn(),
  };

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);
    modelsFacade.templates$ = of([]);
    modelsFacade.templateDeleteResponse$ = new Subject<any>();
    modelsFacade.templateSaveResponse$ = new Subject<any>();
    modelsFacade.templateSaveChangesResponse$ = new Subject<any>();
    modelsFacade.saveTemplate = jest.fn();
    modelsFacade.deleteTemplate = jest.fn();
    const translocoServiceSpy = {
      translate: jest.fn().mockImplementation((key) => key),
    };
    const mepToastServiceSpy = {
      success: jest.fn(),
      error: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [TemplateSelectorComponent],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock },
        { provide: TranslocoService, useValue: translocoServiceSpy },
        { provide: MepToastService, useValue: mepToastServiceSpy },
      ],
    })
      .overrideComponent(TemplateSelectorComponent, {
        set: {
          providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TemplateSelectorComponent);
    component = fixture.componentInstance;
    modelsFacade = TestBed.inject(ModelsFacade) as jest.Mocked<ModelsFacade>;
    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
    translocoService = TestBed.inject(TranslocoService) as jest.Mocked<TranslocoService>;
    mepToastService = TestBed.inject(MepToastService) as jest.Mocked<MepToastService>;

    addModelDialogServiceMock.getCurrentSelectedData.mockReturnValue({
      selectedItemTypes: ['beam', 'column'],
      selectedProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
      mappedQuantities: [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ],
      selectedToiBuilderProperties: ['Assembly Code,Identity Data'],
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(TemplateSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('OnInit()', () => {
    it('should call getAllTemplates on ngOnInit', () => {
      createComponent();
      component.ngOnInit();
      expect(modelsFacade.getAllTemplates).toHaveBeenCalled();
    });
  });

  describe('onTemplateChange()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should set the selected template', () => {
      const template = {
        id: '1',
        name: 'Template1',
        itemTypes: ['objectType'],
        modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
        quantityMappings: [
          { quantityName: 'length' as keyof typeof MappingQuantities, mappingFields: ['Length,Other'] },
          { quantityName: 'width' as keyof typeof MappingQuantities, mappingFields: ['Width,Other'] },
        ],
        groupProperties: ['Assembly Code,Identity Data'],
      };

      component.onTemplateChange(template);

      expect(addModelDialogService.setSelectedTemplate).toHaveBeenCalledWith(template);
    });
  });

  describe('onTemplateOptionClicked', () => {
    beforeEach(() => {
      createComponent();
      component.isSaveAsNewTemplateProcessInitiated = false;
    });

    describe('When option clicked is "save as new template"', () => {
      it('should start the "save as new template" process', () => {
        component.onTemplateOptionClicked(TemplateOptions.saveAs);
        fixture.detectChanges();

        expect(component.isSaveAsNewTemplateProcessInitiated).toBeTrue();
      });

      it('should set text from the selected template if one is selected', () => {
        const translationSpy = jest
          .spyOn(component[`translocoService`], 'translate')
          .mockReturnValueOnce('CopyTextTranslated');
        const existingTemplateName = 'Existing';
        component.selectedTemplate = { name: existingTemplateName } as Template;

        component.onTemplateOptionClicked(TemplateOptions.saveAs);
        fixture.detectChanges();

        expect(component.saveAsTemplateName).toEqual(`${existingTemplateName} (CopyTextTranslated)`);
      });
    });

    it('should start the "save changes" process when option clicked is "save changes"', () => {
      const updateTemplateSpy = jest.spyOn(component, 'updateTemplate');

      component.onTemplateOptionClicked(TemplateOptions.saveChanges);

      expect(updateTemplateSpy).toHaveBeenCalled();
    });

    // this test is just to cover for the default switch case and will need to be updated as the options are added
    it('should not start save as new template process when option clicked is not "Save as new template"', () => {
      component.onTemplateOptionClicked('abc' as any);

      expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
    });
  });

  describe('onTemplateSaveAsConfirmation', () => {
    beforeEach(() => {
      createComponent();
    });

    describe('When confirmation is false - Indicating Cancel button is clicked', () => {
      it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
        component.isSaveAsNewTemplateProcessInitiated = true;
        component.saveAsTemplateName = 'Some text';

        await component.onTemplateSaveAsConfirmation(false);

        expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
        expect(component.saveAsTemplateName).toBe('');
      });

      it('should should not make a call to save template', async () => {
        const spy = jest.spyOn(component[`modelsFacade`], 'saveTemplate');

        await component.onTemplateSaveAsConfirmation(false);

        expect(spy).not.toHaveBeenCalled();
      });
    });

    describe('When confirmation is true - Indicating Save button is clicked', () => {
      const saveTemplateName = 'new template';
      const selectedItemTypes = ['beam', 'column'];
      const selectedModelProperties = ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'];
      const quantityFieldMappings = [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ];
      const toiBuilderProperties = ['Assembly Code,Identity Data'];
      beforeEach(async () => {
        component.saveAsTemplateName = saveTemplateName;
        //   addModelDialogServiceMock.getCurrentSelectedData.mockReturnValue({
        //   selectedItemTypes: selectedItemTypes,
        //   selectedProperties: selectedModelProperties,
        //   mappedQuantities: quantityFieldMappings,
        //   selectedToiBuilderProperties: toiBuilderProperties
        // });
      });

      it('should make a call to save a new template from the existing selected values', async () => {
        modelsFacade.templateSaveResponse$ = of({ isSuccess: true, template: { name: saveTemplateName } as Template });

        await component.onTemplateSaveAsConfirmation(true);

        expect(modelsFacade.saveTemplate).toHaveBeenCalledWith({
          id: null,
          name: saveTemplateName,
          itemTypes: selectedItemTypes,
          modelProperties: selectedModelProperties,
          quantityMappings: quantityFieldMappings,
          groupProperties: toiBuilderProperties,
        } as Template);
      });

      describe('when call to save template is a success', () => {
        const translatedMessage = 'I am translated';
        beforeEach(() => {
          modelsFacade.templateSaveResponse$ = of({
            isSuccess: true,
            template: { name: saveTemplateName } as Template,
          });
          jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
        });

        it('should show a success toast with expected translated message', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(mepToastService.success).toHaveBeenCalledWith(translatedMessage);
        });

        it('should set the new template as selected', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(addModelDialogServiceMock.setSelectedTemplate).toHaveBeenCalledWith({ name: saveTemplateName });
        });

        it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.saveAsTemplateName = 'Some text';

          await component.onTemplateSaveAsConfirmation(false);

          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
          expect(component.saveAsTemplateName).toBe('');
        });
      });

      describe('when call to save template is a failure', () => {
        const translatedMessage = 'I am translated';
        beforeEach(() => {
          modelsFacade.templateSaveResponse$ = of({
            isSuccess: false,
            template: { name: saveTemplateName } as Template,
          });
          jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
        });

        it('should show an error toast with expected translated message', async () => {
          await component.onTemplateSaveAsConfirmation(true);

          expect(mepToastService.error).toHaveBeenCalledWith(translatedMessage);
        });

        it('should NOT set the new template as selected', async () => {
          jest.clearAllMocks();
          await component.onTemplateSaveAsConfirmation(true);

          expect(addModelDialogServiceMock.setSelectedTemplate).not.toHaveBeenCalled();
        });

        it('should stop the save process and reset the saveAsTemplateName to blank', async () => {
          component.isSaveAsNewTemplateProcessInitiated = true;
          component.saveAsTemplateName = 'Some text';

          await component.onTemplateSaveAsConfirmation(false);

          expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
          expect(component.saveAsTemplateName).toBe('');
        });
      });
    });
  });

  describe('onTemplateSaveChangesConfirmation', () => {
    const saveTemplateName = 'new template';
    const translatedMessage = 'I am translated';
    describe('when update is successful', () => {
      const selectedItemTypes = ['beam', 'column'];
      const selectedModelProperties = ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'];
      const quantityFieldMappings = [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ];
      const toiBuilderProperties = ['Assembly Code,Identity Data'];
      beforeEach(() => {
        modelsFacade.templateSaveChangesResponse$ = of({
          isSuccess: true,
          template: { name: saveTemplateName } as Template,
        });
        jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
      });

      it('should save template', async () => {
        component.selectedTemplate = { name: saveTemplateName, id: '12345' } as Template;

        await component.updateTemplate();

        expect(addModelDialogService.getCurrentSelectedData).toHaveBeenCalled();
        expect(modelsFacade.updateTemplate).toHaveBeenCalledWith({
          ...component.selectedTemplate,
          itemTypes: selectedItemTypes,
          modelProperties: selectedModelProperties,
          quantityMappings: quantityFieldMappings,
          groupProperties: toiBuilderProperties,
        });
      });

      it('should show the success toast with the updated template name', async () => {
        await component.updateTemplate();

        expect(mepToastService.success).toHaveBeenCalledWith(translatedMessage);
      });
    });

    describe('when update fails', () => {
      beforeEach(() => {
        modelsFacade.templateSaveChangesResponse$ = of({
          isSuccess: false,
          template: { name: saveTemplateName } as Template,
        });
        jest.spyOn(component[`translocoService`], 'translate').mockReturnValueOnce(translatedMessage);
      });

      it('should show error message when update fails', async () => {
        await component.updateTemplate();

        expect(mepToastService.error).toHaveBeenCalledWith(translatedMessage);
      });
    });
  });

  describe('deleteTemplate()', () => {
    let deleteTemplateSpy: jest.SpyInstance;
    let showDeleteTemplateConfirmationSpy: jest.SpyInstance;
    let translateSpy: jest.SpyInstance;
    let template: Template;
    let successMessage: string;
    let errorMessage: string;

    beforeEach(() => {
      createComponent();
      deleteTemplateSpy = jest.spyOn(modelsFacade, 'deleteTemplate');
      showDeleteTemplateConfirmationSpy = jest.spyOn(component as any, 'showDeleteTemplateConfirmation');
      translateSpy = jest.spyOn(component['translocoService'], 'translate');
      template = { id: '1', name: 'Template1' } as Template;
      successMessage = 'Template deleted successfully';
      errorMessage = 'Failed to delete template';
    });

    describe('when confirmed', () => {
      beforeEach(() => {
        showDeleteTemplateConfirmationSpy.mockResolvedValue(true);
      });

      it('should call deleteTemplate on modelsFacade', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template: template });
        await component.deleteTemplate(template);
        expect(deleteTemplateSpy).toHaveBeenCalledWith(template);
      });

      it('should show success toast if delete is successful', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template: template });
        translateSpy.mockReturnValue(successMessage);
        await component.deleteTemplate(template);
        expect(mepToastService.success).toHaveBeenCalledWith(successMessage);
      });

      it('should show error toast if delete fails', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: false, template: template });
        translateSpy.mockReturnValue(errorMessage);
        await component.deleteTemplate(template);
        expect(mepToastService.error).toHaveBeenCalledWith(errorMessage);
      });
    });

    describe('when not confirmed', () => {
      beforeEach(() => {
        showDeleteTemplateConfirmationSpy.mockResolvedValue(false);
      });

      it('should not call deleteTemplate on modelsFacade', async () => {
        await component.deleteTemplate(template);
        expect(deleteTemplateSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('handleTemplateDelete()', () => {
    let deleteTemplateSpy: jest.SpyInstance;
    let event: Event;
    let template: Template;

    beforeEach(() => {
      createComponent();
      deleteTemplateSpy = jest.spyOn(component, 'deleteTemplate');
      event = new Event('click');
      jest.spyOn(event, 'stopPropagation');
      template = { id: '1', name: 'Template1' } as Template;
    });

    it('should stop event propagation and call deleteTemplate', () => {
      component.handleTemplateDelete(event, template);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(deleteTemplateSpy).toHaveBeenCalledWith(template);
    });
  });
  
  describe('templateEdited', () => {
    it('should update editedTemplate on templateEdited$ change', () => {
      createComponent();
      addModelDialogServiceMock.templateEdited$.next(true);
      expect(component.templateEdited).toBe(true);
    });
  });

  describe('selectedTemplate', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should be set when there is a new value emitted', () => {
      const templateToSetSelected = { id: 'selected' } as Template;

      addModelDialogServiceMock.selectedTemplate$.next(templateToSetSelected);

      expect(component.selectedTemplate).toEqual(templateToSetSelected);
    });
  });

  it('should sort templates by name', (done) => {
    const unsortedTemplates: Template[] = [
      { id: '3', name: 'Template 3', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '1', name: 'Template 1', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '2', name: 'Template 2', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
    ];
    const sortedTemplates = [
      { id: '1', name: 'Template 1', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '2', name: 'Template 2', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
      { id: '3', name: 'Template 3', itemTypes: [], modelProperties: [], quantityMappings: [], groupProperties: [] },
    ];
    modelsFacade.templates$ = of(unsortedTemplates);

    createComponent();

    component.templates$.subscribe((templates) => {
      expect(templates).toEqual(sortedTemplates);
      done();
    });
  });
});
