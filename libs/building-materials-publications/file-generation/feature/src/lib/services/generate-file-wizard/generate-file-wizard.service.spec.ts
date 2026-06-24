import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ExportParameters,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { GenerateFileWizardService } from './generate-file-wizard.service';

describe('GenerateFileWizardService', () => {
  let service: GenerateFileWizardService;
  let router: { navigate: jest.Mock };

  const mockPublicationType: PublicationType = {
    publicationKey: 1,
    shortName: 'ED',
    name: 'Electrical Distributor Price Directory',
  };

  const mockManufacturer: Manufacturer = {
    docSelectKey: 1,
    publicationKey: 1,
    publicationType: 'ED',
    formatName: 'ED General',
    formatId: 1,
    fieldSetName: 'ED General',
    fieldSetId: 1,
    section: '100',
    page: '1',
    manufacturerName: 'Test Manufacturer',
    manufacturerUCC: '000001',
    tscZone: '0',
    manufacturerZone: '100',
    issueDate: '03/30/2026',
    endDocumentNote: 'End Document Note',
    endPageNote: 'End Page Note',
  };

  beforeEach(() => {
    jest.resetAllMocks();
    router = {
      navigate: jest.fn().mockResolvedValue(true),
    };

    TestBed.configureTestingModule({
      providers: [
        GenerateFileWizardService,
        {
          provide: Router,
          useValue: router,
        },
      ],
    });

    service = TestBed.inject(GenerateFileWizardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with first step active and next disabled', () => {
    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.isNextButtonDisabled()).toBe(true);
  });

  it('should expose wizardModel as a readonly signal with initial null values', () => {
    const model = service.wizardModel();

    expect(model.publicationType).toBeNull();
    expect(model.manufacturer).toBeNull();
  });

  it('should update wizard model when publication type is changed', () => {
    service.updatePublicationType(mockPublicationType);

    expect(service.wizardModel().publicationType).toEqual(mockPublicationType);
  });

  it('should update wizard model when manufacturer is changed', () => {
    service.updateManufacturer(mockManufacturer);

    expect(service.wizardModel().manufacturer).toEqual(mockManufacturer);
  });

  it('should set cancelDate to empty string when manufacturer has no issueDate', () => {
    const manufacturerWithoutIssueDate: Manufacturer = { ...mockManufacturer, issueDate: '' };
    service.updateManufacturer(manufacturerWithoutIssueDate);

    expect(service.wizardModel().exportParameters.cancelDate).toBe('');
  });

  it('should set formatted cancelDate string when manufacturer has issueDate', () => {
    const manufacturerWithIssueDate: Manufacturer = { ...mockManufacturer, issueDate: '01/01/2026' };
    service.updateManufacturer(manufacturerWithIssueDate);

    expect(service.wizardModel().exportParameters.cancelDate).toBe('CANCELS 01/01/2026');
  });

  it('should update wizard model when updateExportParameters is called', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);

    const partialExport: Partial<ExportParameters> = { issueDate: '04/01/2026' };
    service.updateExportParameters(partialExport);

    expect(service.wizardModel().exportParameters.issueDate).toBe('04/01/2026');
  });

  it('should enable next on step 0 when publication type is selected', () => {
    service.updatePublicationType(mockPublicationType);

    expect(service.isNextButtonDisabled()).toBe(false);
  });

  it('should move to next step and update stepper classes', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();

    expect(service.currentStepIndex).toBe(1);
    expect(service.stepperConfig[0].customClass).toBe('completed');
    expect(service.stepperConfig[1].customClass).toBe('active');
  });

  it('should keep next button disabled on step 1 until manufacturer is selected', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();

    expect(service.isNextButtonDisabled()).toBe(true);

    service.updateManufacturer(mockManufacturer);

    expect(service.isNextButtonDisabled()).toBe(false);
  });

  it('should enable generate button on the review step if all required fields are filled', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();

    expect(service.wizardModel().exportParameters.publicationType).not.toBeNull();
    expect(service.wizardModel().exportParameters.formatId).not.toBeNull();
    expect(service.wizardModel().exportParameters.fieldSetId).not.toBeNull();

    expect(service.currentStepIndex).toBe(2);
    expect(service.isGenerateButtonDisabled()).toBe(false);
  });

  it('should disable generate button when required fields are not filled', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();
    service.updateExportParameters({ formatId: null });
    service.updateExportParameters({ fieldSetId: null });

    expect(service.currentStepIndex).toBe(2);
    expect(service.isGenerateButtonDisabled()).toBe(true);
  });

  it('should go to previous step, reactivate prior step and reset wizard model for step', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.goToPreviousStep();

    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.stepperConfig[1].customClass).toBeUndefined();
    expect(service.wizardModel().publicationType).toBeNull();
    expect(service.isNextButtonDisabled()).toBe(true);
  });

  it('should not go below first step', () => {
    service.goToPreviousStep();

    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
  });

  it('should ignore invalid indexes when marking a step as completed', () => {
    const initialConfig = service.stepperConfig;

    (service as any).markStepAsCompleted(-1, true);

    expect(service.stepperConfig).toEqual(initialConfig);
  });

  it('should ignore invalid indexes when marking a step as active', () => {
    const initialConfig = service.stepperConfig;

    (service as any).markStepAsActive(-1, true);

    expect(service.stepperConfig).toEqual(initialConfig);
  });

  it('should go to previous step from review step without resetting export parameters', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();
    service.goToPreviousStep();

    expect(service.currentStepIndex).toBe(1);
    expect(service.stepperConfig[1].customClass).toBe('active');
    expect(service.wizardModel().exportParameters).not.toBeNull();
  });

  it('should reset state and navigate to dashboard when finishing last step', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();
    service.goToNextStep();
    service.completeWizard();

    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.isNextButtonDisabled()).toBe(true);
    expect(service.isGenerateButtonDisabled()).toBe(true);
  });

  it('should return true for isShowGenerateButton on the last step', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();

    expect(service.currentStepIndex).toBe(2);
    expect(service.isShowGenerateButton()).toBe(true);
  });

  it('should return false for isShowGenerateButton when not on the last step', () => {
    expect(service.currentStepIndex).toBe(0);
    expect(service.isShowGenerateButton()).toBe(false);
  });

  it('should reset state and navigate to dashboard when canceled', () => {
    service.updatePublicationType(mockPublicationType);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.cancelWizard();

    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.isNextButtonDisabled()).toBe(true);
  });
});
