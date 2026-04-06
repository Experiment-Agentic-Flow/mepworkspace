import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Manufacturer, PublicationType } from '@hcworkspace/building-materials-publications/file-generation/model';
import { GenerateFileWizardService } from './generate-file-wizard.service';

describe('GenerateFileWizardService', () => {
  let service: GenerateFileWizardService;
  let router: { navigate: jest.Mock };

  const mockPublicationTypes: PublicationType[] = [
    {
      publicationKey: 1,
      shortName: 'ED',
      name: 'Electrical Distributor Price Directory',
    },
  ];

  const mockManufacturer: Manufacturer = {
    id: '0',
    publicationType: 'ED',
    formatName: 'ED General',
    fieldSetName: 'ED General',
    section: '100',
    page: '1',
    manufacturerName: 'Test Manufacturer',
    manufacturerUCC: '000001',
    tscZone: '0',
    manufacturerZone: '100',
    issueDate: '03/30/2026',
  };

  beforeEach(() => {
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

    expect(model.publicationTypes).toBeNull();
    expect(model.manufacturer).toBeNull();
  });

  it('should update wizard model when publication types are changed', () => {
    service.updatePublicationTypes(mockPublicationTypes);

    expect(service.wizardModel().publicationTypes).toEqual(mockPublicationTypes);
  });

  it('should update wizard model when manufacturer is changed', () => {
    service.updateManufacturer(mockManufacturer);

    expect(service.wizardModel().manufacturer).toEqual(mockManufacturer);
  });

  it('should enable next on step 0 when publication types are selected', () => {
    service.updatePublicationTypes(mockPublicationTypes);

    expect(service.isNextButtonDisabled()).toBe(false);
  });

  it('should move to next step and update stepper classes', () => {
    service.updatePublicationTypes(mockPublicationTypes);

    service.goToNextStep();

    expect(service.currentStepIndex).toBe(1);
    expect(service.stepperConfig[0].customClass).toBe('completed');
    expect(service.stepperConfig[1].customClass).toBe('active');
  });

  it('should keep next disabled on step 1 until manufacturer is selected', () => {
    service.updatePublicationTypes(mockPublicationTypes);
    service.goToNextStep();

    expect(service.isNextButtonDisabled()).toBe(true);

    service.updateManufacturer(mockManufacturer);

    expect(service.isNextButtonDisabled()).toBe(false);
  });

  it('should disable next on the review step', () => {
    service.updatePublicationTypes(mockPublicationTypes);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();

    expect(service.currentStepIndex).toBe(2);
    expect(service.isNextButtonDisabled()).toBe(true);
  });

  it('should go to previous step, reactivate prior step and reset wizard model for step', () => {
    service.updatePublicationTypes(mockPublicationTypes);
    service.goToNextStep();

    service.goToPreviousStep();

    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.stepperConfig[1].customClass).toBeUndefined();
    expect(service.wizardModel().publicationTypes).toBeNull();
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

  it('should reset state and navigate to dashboard when finishing last step', () => {
    service.updatePublicationTypes(mockPublicationTypes);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);
    service.goToNextStep();

    service.goToNextStep();

    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.isNextButtonDisabled()).toBe(true);
  });

  it('should reset state and navigate to dashboard when canceled', () => {
    service.updatePublicationTypes(mockPublicationTypes);
    service.goToNextStep();
    service.updateManufacturer(mockManufacturer);

    service.cancelWizard();

    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
    expect(service.currentStepIndex).toBe(0);
    expect(service.stepperConfig[0].customClass).toBe('active');
    expect(service.isNextButtonDisabled()).toBe(true);
  });
});
