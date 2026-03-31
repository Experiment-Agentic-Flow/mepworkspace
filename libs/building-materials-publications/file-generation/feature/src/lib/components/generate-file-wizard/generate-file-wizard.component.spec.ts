import { TestBed } from '@angular/core/testing';
import { GenerateFileWizardService } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { Manufacturer, PublicationType } from '@hcworkspace/building-materials-publications/file-generation/model';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';
import { GenerateFileWizardComponent } from './generate-file-wizard.component';

describe('GenerateFileWizardComponent', () => {
  let component: GenerateFileWizardComponent;
  let generateFileWizardService: {
    currentStepIndex: number;
    stepperConfig: IStepperItem[];
    goToNextStep: jest.Mock;
    goToPreviousStep: jest.Mock;
    cancelWizard: jest.Mock;
    isNextButtonDisabled: jest.Mock<boolean, []>;
    updatePublicationTypes: jest.Mock;
    updateManufacturer: jest.Mock;
  };

  beforeEach(() => {
    generateFileWizardService = {
      currentStepIndex: 0,
      stepperConfig: [{ label: 'Step 0', customClass: 'active' }] as IStepperItem[],
      goToNextStep: jest.fn(),
      goToPreviousStep: jest.fn(),
      cancelWizard: jest.fn(),
      isNextButtonDisabled: jest.fn().mockReturnValue(true),
      updatePublicationTypes: jest.fn(),
      updateManufacturer: jest.fn(),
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

  it('should delegate goToNextStep to the service', () => {
    component.goToNextStep();

    expect(generateFileWizardService.goToNextStep).toHaveBeenCalled();
  });

  it('should delegate goToPreviousStep to the service', () => {
    component.goToPreviousStep();

    expect(generateFileWizardService.goToPreviousStep).toHaveBeenCalled();
  });

  it('should delegate cancelWizard to the service', () => {
    component.cancelWizard();

    expect(generateFileWizardService.cancelWizard).toHaveBeenCalled();
  });

  it('should return disabled state from the service', () => {
    expect(component.isNextButtonDisabled()).toBe(true);
    expect(generateFileWizardService.isNextButtonDisabled).toHaveBeenCalled();
  });

  it('should delegate selected publication types to the service', () => {
    const publicationTypes: PublicationType[] = [
      { publicationKey: 1, shortName: 'ED', name: 'Electrical Distributor Price Directory' },
    ];

    component.handlePublicationTypeSelected(publicationTypes);

    expect(generateFileWizardService.updatePublicationTypes).toHaveBeenCalledWith(publicationTypes);
  });

  it('should delegate selected manufacturer to the service', () => {
    const manufacturer: Manufacturer = {
      id: '0',
      publicationType: 'ED',
      formatName: 'Format A',
      fieldSetName: 'Field Set A',
      section: 'A',
      page: 1,
      manufacturerName: 'Test Manufacturer',
      manufacturerUCC: '12345',
      tscZone: 'T1',
      manufacturerZone: 'M1',
      issueDate: '03/30/2026',
    };

    component.handleManufacturerSelected(manufacturer);

    expect(generateFileWizardService.updateManufacturer).toHaveBeenCalledWith(manufacturer);
  });
});
