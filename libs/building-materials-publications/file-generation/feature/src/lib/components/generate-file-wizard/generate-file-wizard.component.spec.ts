import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ExportParameters,
  GenerateFileWizardModel,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';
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
    generateFile: jest.Mock;
    isNextButtonDisabled: jest.Mock<boolean>;
    isGenerateButtonDisabled: jest.Mock<boolean>;
    isShowGenerateButton: jest.Mock<boolean>;
    updatePublicationType: jest.Mock;
    updateManufacturer: jest.Mock;
    updateExportParameters: jest.Mock;
  };

  beforeEach(() => {
    generateFileWizardService = {
      currentStepIndex: 0,
      stepperConfig: [{ label: 'Step 0', customClass: 'active' }] as IStepperItem[],
      wizardModel: signal<GenerateFileWizardModel>({
        publicationType: null as unknown as PublicationType,
        manufacturer: null as unknown as Manufacturer,
        exportParameters: null as unknown as ExportParameters,
      }),
      goToNextStep: jest.fn(),
      goToPreviousStep: jest.fn(),
      cancelWizard: jest.fn(),
      generateFile: jest.fn(),
      isNextButtonDisabled: jest.fn().mockReturnValue(true),
      isGenerateButtonDisabled: jest.fn().mockReturnValue(false),
      isShowGenerateButton: jest.fn().mockReturnValue(false),
      updatePublicationType: jest.fn(),
      updateManufacturer: jest.fn(),
      updateExportParameters: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: GenerateFileWizardService, useValue: generateFileWizardService }],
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
      id: '0',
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

  it('should delegate generateFile to the service', () => {
    component.generateFile();

    expect(generateFileWizardService.generateFile).toHaveBeenCalled();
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
