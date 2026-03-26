import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { GenerateFileWizardComponent } from './generate-file-wizard.component';

describe('GenerateFileWizardComponent', () => {
  let component: GenerateFileWizardComponent;
  let router: { navigate: jest.Mock };

  beforeEach(() => {
    router = {
      navigate: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: router }],
    });

    component = TestBed.runInInjectionContext(() => new GenerateFileWizardComponent());
  });

  it('should initialize on first step with the first step active', () => {
    expect((component as any).currentStepIndex).toBe(0);
    expect((component as any).stepperConfig()[0].customClass).toBe('active');
    expect((component as any).stepperConfig()[1].customClass).toBeUndefined();
    expect((component as any).stepperConfig()[2].customClass).toBeUndefined();
  });

  it('should move to the next step and update step styles', () => {
    component.goToNextStep();

    expect((component as any).currentStepIndex).toBe(1);
    expect((component as any).stepperConfig()[0].customClass).toBe('completed');
    expect((component as any).stepperConfig()[1].customClass).toBe('active');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to dashboard when going next from last step', () => {
    (component as any).currentStepIndex = 2;

    component.goToNextStep();

    expect((component as any).stepperConfig()[2].customClass).toBe('completed');
    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
  });

  it('should move to the previous step and reactivate it', () => {
    component.goToNextStep();
    component.goToNextStep();

    component.goToPreviousStep();

    expect((component as any).currentStepIndex).toBe(1);
    expect((component as any).stepperConfig()[2].customClass).toBeUndefined();
    expect((component as any).stepperConfig()[1].customClass).toBe('active');
  });

  it('should do nothing when going previous from first step', () => {
    component.goToPreviousStep();

    expect((component as any).currentStepIndex).toBe(0);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should navigate to dashboard when canceling wizard', () => {
    component.cancelWizard();

    expect(router.navigate).toHaveBeenCalledWith(['/file-generation/dashboard']);
  });

  it('should disable next button on first step when no publication types are selected', () => {
    expect((component as any).currentStepIndex).toBe(0);
    expect(component.isNextButtonDisabled()).toBe(true);
  });

  it('should enable next button on first step when publication types are selected', () => {
    component.handlePublicationTypeSelected([
      { publicationKey: 1, shortName: 'ED', name: 'Electrical Distributor Price Directory' },
    ]);

    expect((component as any).currentStepIndex).toBe(0);
    expect(component.isNextButtonDisabled()).toBe(false);
  });

  it('should enable next button on second step when manufacturer is selected', () => {
    component.goToNextStep();
    component.handleManufacturerSelected({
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
      issueDate: '2026-03-24',
    });

    expect((component as any).currentStepIndex).toBe(1);
    expect(component.isNextButtonDisabled()).toBe(false);
  });

  it('should disable next button on second step when manufacturer is not selected', () => {
    component.goToNextStep();

    expect((component as any).currentStepIndex).toBe(1);
    expect(component.isNextButtonDisabled()).toBe(true);
  });

  it('should disable next button on third step', () => {
    component.goToNextStep();
    component.goToNextStep();

    expect((component as any).currentStepIndex).toBe(2);
    expect(component.isNextButtonDisabled()).toBe(true);
  });

  it('should store selected publication types in wizard model', () => {
    const publicationTypes = [{ publicationKey: 1, shortName: 'ED', name: 'Electrical Distributor Price Directory' }];

    component.handlePublicationTypeSelected(publicationTypes);

    expect((component as any).wizardModel.publicationTypes).toBe(publicationTypes);
  });

  it('should store selected manufacturer in wizard model', () => {
    const manufacturer = {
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
      issueDate: '2026-03-24',
    };

    component.handleManufacturerSelected(manufacturer);

    expect((component as any).wizardModel.manufacturer).toBe(manufacturer);
  });

  it('should not update steps when marking completion with invalid index', () => {
    const initialConfig = (component as any).stepperConfig();

    (component as any).markStepAsCompleted(-1, true);

    expect((component as any).stepperConfig()).toEqual(initialConfig);
  });

  it('should not update steps when marking active with invalid index', () => {
    const initialConfig = (component as any).stepperConfig();

    (component as any).markStepAsActive(-1, true);

    expect((component as any).stepperConfig()).toEqual(initialConfig);
  });
});
