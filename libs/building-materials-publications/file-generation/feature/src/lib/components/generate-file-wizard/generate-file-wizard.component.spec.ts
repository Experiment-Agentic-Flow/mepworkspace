import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  ExportParameters,
  GenerateFileWizardModel,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';
import { BehaviorSubject } from 'rxjs';
import { GenerateFileWizardService } from '../../services';
import { GenerateFileWizardComponent } from './generate-file-wizard.component';

describe('GenerateFileWizardComponent', () => {
  let component: GenerateFileWizardComponent;
  let generateFileWizardService: {
    currentStepIndex: number;
    stepperConfig: IStepperItem[];
    wizardModel: ReturnType<typeof signal<GenerateFileWizardModel>>;
    goToNextStep: jest.Mock;
    goToPreviousStep: jest.Mock;
    cancelWizard: jest.Mock;
    completeWizard: jest.Mock;
    isNextButtonDisabled: jest.Mock<boolean>;
    isGenerateButtonDisabled: jest.Mock<boolean>;
    isShowGenerateButton: jest.Mock<boolean>;
    updatePublicationType: jest.Mock;
    updateManufacturer: jest.Mock;
    updateExportParameters: jest.Mock;
  };
  let createdExportId$: BehaviorSubject<string | null>;
  let exportError$: BehaviorSubject<string | null>;
  let fileGenerationFacade: {
    createdExportId$: BehaviorSubject<string | null>;
    exportError$: BehaviorSubject<string | null>;
    createExport: jest.Mock;
  };

  beforeEach(() => {
    createdExportId$ = new BehaviorSubject<string | null>(null);
    exportError$ = new BehaviorSubject<string | null>(null);

    generateFileWizardService = {
      currentStepIndex: 0,
      stepperConfig: [{ label: 'Step 0', customClass: 'active' }] as IStepperItem[],
      wizardModel: signal<GenerateFileWizardModel>({
        publicationType: null,
        manufacturer: null,
        exportParameters: {
          selectionId: 1,
          manufacturerName: 'Test Manufacturer',
          publicationType: 'ED',
          formatId: 1,
          fieldSetId: 1,
          manufacturerUCC: '12345',
          cancelDate: '03/30/2026',
        } as ExportParameters,
      }),
      goToNextStep: jest.fn(),
      goToPreviousStep: jest.fn(),
      cancelWizard: jest.fn(),
      completeWizard: jest.fn(),
      isNextButtonDisabled: jest.fn().mockReturnValue(true),
      isGenerateButtonDisabled: jest.fn().mockReturnValue(false),
      isShowGenerateButton: jest.fn().mockReturnValue(false),
      updatePublicationType: jest.fn(),
      updateManufacturer: jest.fn(),
      updateExportParameters: jest.fn(),
    };

    fileGenerationFacade = {
      createdExportId$,
      exportError$,
      createExport: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: GenerateFileWizardService, useValue: generateFileWizardService },
        { provide: FileGenerationFacade, useValue: fileGenerationFacade },
      ],
    });

    component = TestBed.runInInjectionContext(() => new GenerateFileWizardComponent());
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should expose currentStepIndex from the service', () => {
    expect(component.currentStepIndex).toBe(0);
  });

  it('should expose stepperConfig from the service', () => {
    expect(component.stepperConfig).toEqual([{ label: 'Step 0', customClass: 'active' }]);
  });

  it('should expose wizardModel from the service', () => {
    expect(component['wizardModel']).toBe(generateFileWizardService.wizardModel);
  });

  it('should delegate goToNextStep to the service', () => {
    component.goToNextStep();

    expect(generateFileWizardService.goToNextStep).toHaveBeenCalled();
  });

  it('should delegate goToPreviousStep to the service', () => {
    component.goToPreviousStep();

    expect(generateFileWizardService.goToPreviousStep).toHaveBeenCalled();
  });

  it('should show cancel confirmation modal', () => {
    component.showCancelConfirmation();

    expect(component.isShowCancelConfirmationModal).toBe(true);
  });

  it('should delegate cancelWizard to the service when isCanceled is true', () => {
    component.cancelWizard(true);

    expect(generateFileWizardService.cancelWizard).toHaveBeenCalled();
  });

  it('should not delegate cancelWizard to the service when isCanceled is false', () => {
    component.cancelWizard(false);

    expect(generateFileWizardService.cancelWizard).not.toHaveBeenCalled();
  });

  it('should delegate selected publication type to the service', () => {
    const publicationType: PublicationType = {
      publicationKey: 1,
      shortName: 'ED',
      name: 'Electrical Distributor Price Directory',
    };

    component.handlePublicationTypeSelected(publicationType);

    expect(generateFileWizardService.updatePublicationType).toHaveBeenCalledWith(publicationType);
  });

  it('should delegate selected manufacturer to the service', () => {
    const manufacturer: Manufacturer = {
      docSelectKey: 1,
      publicationKey: 1,
      publicationType: 'ED',
      formatName: 'Format A',
      formatId: 1,
      fieldSetName: 'Field Set A',
      fieldSetId: 1,
      section: 'A',
      page: '1',
      manufacturerName: 'Test Manufacturer',
      manufacturerUCC: '12345',
      tscZone: 'T1',
      manufacturerZone: 'M1',
      issueDate: '03/30/2026',
    };

    component.handleManufacturerSelected(manufacturer);

    expect(generateFileWizardService.updateManufacturer).toHaveBeenCalledWith(manufacturer);
  });

  it('should delegate export parameters change to the service', () => {
    const exportParameters: Partial<ExportParameters> = { issueDate: '04/06/2026' };

    component.handleExportParametersChanged(exportParameters);

    expect(generateFileWizardService.updateExportParameters).toHaveBeenCalledWith(exportParameters);
  });

  it('should create export and set loading to true when generateFile is called', () => {
    const exportParameters = generateFileWizardService.wizardModel().exportParameters;

    component.generateFile();

    expect(component.loading()).toBe(true);
    expect(fileGenerationFacade.createExport).toHaveBeenCalledWith(exportParameters);
  });

  it('should complete wizard and stop loading when created export id is emitted', () => {
    component.generateFile();
    createdExportId$.next('export-123');
    TestBed.tick();

    expect(component.loading()).toBe(false);
    expect(generateFileWizardService.completeWizard).toHaveBeenCalled();
  });

  it('should keep loading and not complete wizard when created export id is not emitted', () => {
    component.generateFile();
    createdExportId$.next(null);

    expect(component.loading()).toBe(true);
    expect(generateFileWizardService.completeWizard).not.toHaveBeenCalled();
  });

  it('should complete wizard and stop loading when export error is emitted', () => {
    component.loading.set(true);

    exportError$.next('Create export failed');
    TestBed.tick();

    expect(component.loading()).toBe(false);
    expect(generateFileWizardService.completeWizard).toHaveBeenCalled();
  });

  it('should not complete wizard when export error is not present', () => {
    exportError$.next(null);
    TestBed.tick();

    expect(generateFileWizardService.completeWizard).not.toHaveBeenCalled();
  });

  it('should delegate isNextButtonDisabled to the service', () => {
    generateFileWizardService.isNextButtonDisabled.mockReturnValue(true);

    expect(component.isNextButtonDisabled()).toBe(true);
    expect(generateFileWizardService.isNextButtonDisabled).toHaveBeenCalled();
  });

  it('should delegate isGenerateButtonDisabled to the service', () => {
    generateFileWizardService.isGenerateButtonDisabled.mockReturnValue(false);

    expect(component.isGenerateButtonDisabled()).toBe(false);
    expect(generateFileWizardService.isGenerateButtonDisabled).toHaveBeenCalled();
  });

  it('should delegate isShowGenerateButton to the service', () => {
    generateFileWizardService.isShowGenerateButton.mockReturnValue(true);

    expect(component.isShowGenerateButton()).toBe(true);
    expect(generateFileWizardService.isShowGenerateButton).toHaveBeenCalled();
  });
});
