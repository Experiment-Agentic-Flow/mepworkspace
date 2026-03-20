import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TemplateComponent } from './template.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { of, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MappingQuantities } from '../../../assets/default-data/mapping-quantities';
import {
  Template,
  TemplateOptions,
} from '@hcworkspace/livecount/models/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { DialogRef } from '@ngneat/dialog';

describe('TemplateComponent', () => {
  let component: TemplateComponent;
  let fixture: ComponentFixture<TemplateComponent>;
  let modelsFacade: jest.Mocked<ModelsFacade>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  let translocoService: jest.Mocked<TranslocoService>;
  let mepToastService: jest.Mocked<Partial<MepToastService>>;

  const addModelDialogServiceMock = {
    templateEdited$: new Subject<boolean>(),
    selectedTemplate$: new Subject<Template>(),
    setSelectedTemplate: jest.fn(),
    getCurrentSelectedData: jest.fn(),
    discardChangesToTemplate: jest.fn(),
  };

  const dialogService = <Partial<MepDialogService>>{
    customDialog: () => ({
      afterClosed$: of(true),
    }),
  };

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade) as jest.Mocked<ModelsFacade>;
    spyOnAllFunctions(modelsFacade);
    modelsFacade.templates$ = of([]);
    modelsFacade.templateDeleteResponse$ = new Subject<any>();
    modelsFacade.templateSaveResponse$ = new Subject<any>();
    modelsFacade.templateUpdateResponse$ = new Subject<any>();
    modelsFacade.saveTemplate = jest.fn();
    modelsFacade.deleteTemplate = jest.fn();
    modelsFacade.updateTemplate = jest.fn();
    const translocoServiceSpy = {
      translate: jest.fn().mockImplementation((key) => key),
    };
    const mepToastServiceSpy = {
      success: jest.fn(),
      error: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [TemplateComponent],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock },
        { provide: TranslocoService, useValue: translocoServiceSpy },
        { provide: MepToastService, useValue: mepToastServiceSpy },
        { provide: MepDialogService, useValue: dialogService },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(TemplateComponent, {
        set: {
          providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TemplateComponent);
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
    fixture = TestBed.createComponent(TemplateComponent);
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
      const updateTemplateSpy = jest.spyOn(component as any, 'updateTemplate');

      component.onTemplateOptionClicked(TemplateOptions.saveChanges);

      expect(updateTemplateSpy).toHaveBeenCalled();
    });

    // this test is just to cover for the default switch case and will need to be updated as the options are added
    it('should not start save as new template process when option clicked is not "Save as new template"', () => {
      component.onTemplateOptionClicked('abc' as any);

      expect(component.isSaveAsNewTemplateProcessInitiated).toBeFalse();
    });

    describe('When option clicked is "discard changes"', () => {
      let discardChangesSpy: jest.SpyInstance;
      const mockTemplate: Template = { name: 'Test Template' } as Template;

      beforeEach(() => {
        discardChangesSpy = jest.spyOn(component as any, 'discardChanges');
        component.selectedTemplate = mockTemplate;
      });

      it('should open the discard confirmation dialog with the selected template', () => {
        component.onTemplateOptionClicked(TemplateOptions.discardChanges);

        expect(discardChangesSpy).toHaveBeenCalled();
      });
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
      });

      it('should make a call to save a new template from the existing selected values', async () => {
        modelsFacade.templateSaveResponse$ = of({ isSuccess: true, template: { name: saveTemplateName } as Template });

        await component.onTemplateSaveAsConfirmation(true);

        expect(modelsFacade.saveTemplate).toHaveBeenCalledWith({
          id: null,
          name: saveTemplateName,
          itemTypes: selectedItemTypes,
          // modelProperties: selectedModelProperties, // Property has been commented out in the implementation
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

  describe('discardChanges()', () => {
    let translateSpy: jest.SpyInstance;
    let dialogSpy: jest.SpyInstance;
    let discardChangesToTemplate: jest.SpyInstance;
    const mockTemplate: Template = { name: 'Test Template' } as Template;
    beforeEach(() => {
      jest.clearAllMocks();
      createComponent();
      component.selectedTemplate = mockTemplate;
      dialogSpy = jest.spyOn(dialogService, 'customDialog');
      dialogSpy.mockReturnValue({
        afterClosed$: of(true),
      } as DialogRef);
      // Spy on the discardChangesToTemplate method
      discardChangesToTemplate = jest.spyOn(addModelDialogService, 'discardChangesToTemplate');
      translateSpy = jest.spyOn(component['translocoService'], 'translate');
    });
    it('should open the confirmation dialog with expected parameters', async () => {
      const translatedTitle = 'Discard changes for all steps';
      const translatedMessage = 'Are you sure you wish to discard changes made to sample template? This cannot be undone.';
      const translatedDiscardChangesButton = 'Discard changes';
      const translatedCancelButton = 'Cancel';
      translateSpy
        .mockReturnValueOnce(translatedTitle)
        .mockReturnValueOnce(translatedMessage)
        .mockReturnValueOnce(translatedDiscardChangesButton)
        .mockReturnValueOnce(translatedCancelButton);

      await component[`discardChanges`]();

      expect(dialogSpy).toHaveBeenCalledWith({
        isCloseDisabled: true,
        dialogHeight: '170px',
        dialogMinHeight: '120px',
        dialogWidth: '420px',
        title: translatedTitle,
        message: translatedMessage,
        primaryButtonText: translatedDiscardChangesButton,
        secondaryButtonText: translatedCancelButton,
      });
    });

    it('should call resetToInitialState when user confirms the dialog', async () => {
      await component[`discardChanges`]();

      expect(discardChangesToTemplate).toHaveBeenCalled();
    });

    it('should NOT call resetToInitialState when user cancels the dialog', async () => {
      dialogSpy.mockReturnValue({ afterClosed$: of(false) } as DialogRef);

      await component[`discardChanges`]();

      expect(discardChangesToTemplate).not.toHaveBeenCalled();
    });
  });

  describe('updateTemplate()', () => {
    const saveTemplateName = 'new template';
    const translatedMessage = 'I am translated';
    const selectedItemTypes = ['beam', 'column'];
    const selectedModelProperties = ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'];
    const quantityFieldMappings = [
      { quantityName: 'length', mappingFields: ['Length,Other'] },
      { quantityName: 'width', mappingFields: ['Width,Other'] },
    ];
    const toiBuilderProperties = ['Assembly Code,Identity Data'];
    const templateId = '12345';
    
    beforeEach(() => {
      createComponent();
      component.selectedTemplate = { name: saveTemplateName, id: templateId } as Template;
      jest.spyOn(component['translocoService'], 'translate').mockReturnValueOnce(translatedMessage);
    });

    describe('when update is successful', () => {
      const updatedTemplate = { 
        name: saveTemplateName, 
        id: templateId,
        itemTypes: selectedItemTypes,
        // modelProperties: selectedModelProperties, // Property has been commented out in the implementation
        quantityMappings: quantityFieldMappings,
        groupProperties: toiBuilderProperties
      } as Template;
      
      beforeEach(() => {
        modelsFacade.templateUpdateResponse$ = of({
          isSuccess: true,
          template: updatedTemplate
        });
      });

      it('should call updateTemplate with the correct template data', async () => {
        await component['updateTemplate']();

        expect(addModelDialogService.getCurrentSelectedData).toHaveBeenCalled();
        expect(modelsFacade.updateTemplate).toHaveBeenCalledWith(updatedTemplate);
      });

      it('should show a success toast with the translated message', async () => {
        await component['updateTemplate']();

        expect(mepToastService.success).toHaveBeenCalledWith(translatedMessage);
      });

      it('should set the updated template as the selected template', async () => {
        await component['updateTemplate']();

        expect(addModelDialogService.setSelectedTemplate).toHaveBeenCalledWith(updatedTemplate);
      });
    });

    describe('when update fails', () => {
      beforeEach(() => {
        modelsFacade.templateUpdateResponse$ = of({
          isSuccess: false,
          template: { name: saveTemplateName } as Template,
        });
      });

      it('should show an error message', async () => {
        await component['updateTemplate']();

        expect(mepToastService.error).toHaveBeenCalledWith(translatedMessage);
      });

      it('should not set the template as selected', async () => {
        jest.clearAllMocks();
        
        await component['updateTemplate']();

        expect(addModelDialogService.setSelectedTemplate).not.toHaveBeenCalled();
      });
    });
  });

  describe('deleteTemplate()', () => {
    let mepDialogServiceSpy: jest.SpyInstance;
    let translateSpy: jest.SpyInstance;
    let template: Template;

    beforeEach(() => {
      createComponent();
      mepDialogServiceSpy = jest.spyOn(component['mepDialogService'], 'customDialog');
      translateSpy = jest.spyOn(component['translocoService'], 'translate');
      template = { id: '1', name: 'Template1' } as Template;
    });

    it('should show dialog with correct configuration', async () => {
      mepDialogServiceSpy.mockReturnValue({ afterClosed$: of(true) });
      modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template });
      
      const translatedTitle = 'Delete Template';
      const translatedMessage = 'Are you sure you want to delete Template1?';
      const translatedDeleteButton = 'Delete';
      const translatedCancelButton = 'Cancel';

      translateSpy
        .mockReturnValueOnce(translatedTitle)
        .mockReturnValueOnce(translatedMessage)
        .mockReturnValueOnce(translatedDeleteButton)
        .mockReturnValueOnce(translatedCancelButton);

      await component[`deleteTemplate`](template);

      expect(mepDialogServiceSpy).toHaveBeenCalledWith({
        isCloseDisabled: true,
        dialogHeight: '174px',
        dialogMinHeight: '120px',
        dialogWidth: '420px',
        title: translatedTitle,
        message: translatedMessage,
        primaryButtonText: translatedDeleteButton,
        secondaryButtonText: translatedCancelButton
      });
    });

    describe('when confirmed', () => {
      beforeEach(() => {
        mepDialogServiceSpy.mockReturnValue({ afterClosed$: of(true) });
      });

      it('should call deleteTemplate method with the template', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template });

        await component[`deleteTemplate`](template);

        expect(modelsFacade.deleteTemplate).toHaveBeenCalledWith(template);
      });

      it('should show success toast when delete is successful', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: true, template });
        translateSpy.mockReturnValue('Template deleted successfully');

        await component[`deleteTemplate`](template);

        expect(mepToastService.success).toHaveBeenCalledWith('Template deleted successfully');
        expect(mepToastService.error).not.toHaveBeenCalled();
      });

      it('should show error toast when delete fails', async () => {
        modelsFacade.templateDeleteResponse$ = of({ isSuccess: false, template });
        translateSpy.mockReturnValue('Failed to delete template');

        await component[`deleteTemplate`](template);

        expect(mepToastService.error).toHaveBeenCalledWith('Failed to delete template');
        expect(mepToastService.success).not.toHaveBeenCalled();
      });
    });

    describe('when not confirmed', () => {
      beforeEach(() => {
        mepDialogServiceSpy.mockReturnValue({ afterClosed$: of(false) });
      });

      it('should not delete template or show toasts', async () => {
        await component[`deleteTemplate`](template);

        expect(modelsFacade.deleteTemplate).not.toHaveBeenCalled();
        expect(mepToastService.success).not.toHaveBeenCalled();
        expect(mepToastService.error).not.toHaveBeenCalled();
      });
    });
  });

  describe('handleTemplateDelete()', () => {
    let event: Event;
    let template: Template;
    let deleteTemplateSpy: jest.SpyInstance;

    beforeEach(() => {
      createComponent();
      event = new Event('click');
      jest.spyOn(event, 'stopPropagation');
      template = { id: '1', name: 'Template1' } as Template;
      deleteTemplateSpy = jest.spyOn(component as any, 'deleteTemplate');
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
