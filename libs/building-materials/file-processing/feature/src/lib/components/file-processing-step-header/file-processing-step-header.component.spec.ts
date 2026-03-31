import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProcessingStep, FileJobStepName, FileJob } from '@hcworkspace/building-materials/file-processing/model';
import { FilesService } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let filesService: jest.Mocked<FilesService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const filesServiceStub = {
      getFile: jest.fn().mockReturnValue(of({ activeStep: FileJobStepName.Mapping } as FileJob)),
    };
    const routerStub = { navigate: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [FileProcessingStepHeaderComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ fileId: 'file-123' }),
          },
        },
        { provide: FilesService, useValue: filesServiceStub },
        { provide: Router, useValue: routerStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    filesService = TestBed.inject(FilesService) as jest.Mocked<FilesService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize route fileId signal', () => {
    expect(component.fileId()?.['fileId']).toBe('file-123');
  });

  it('should call getFile with fileId from route params', () => {
    expect(filesService.getFile).toHaveBeenCalledWith('file-123');
  });

  it('should navigate to the mapped step on load', () => {
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should set activeStep to the resolved step', () => {
    expect(component.activeStep()).toBe(ProcessingStep.Mapping);
  });

  it('should fallback to ProcessingStep.Mapping when file.activeStep is missing', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: null } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(ProcessingStep.Mapping);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should map BusinessRulesConfiguration activeStep to ProcessingStep.BusinessRules', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: FileJobStepName.BusinessRulesConfiguration } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(ProcessingStep.BusinessRules);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.BusinessRules],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should map RawDataTransformation activeStep to ProcessingStep.RawDataTransformation', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: FileJobStepName.RawDataTransformation } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(ProcessingStep.RawDataTransformation);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.RawDataTransformation],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should map MatchingAndComparison activeStep to ProcessingStep.MatchingComparison', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: FileJobStepName.MatchingAndComparison } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(ProcessingStep.MatchingComparison);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.MatchingComparison],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should map Ingestion activeStep to ProcessingStep.Mapping', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: FileJobStepName.Ingestion } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(ProcessingStep.Mapping);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should navigate to dashboard on API error', () => {
    filesService.getFile.mockReturnValue(throwError(() => new Error('Not found')));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
  });

  it('should navigate to dashboard on cancel', () => {
    router.navigate.mockClear();

    component.onCancel();

    expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
  });

  it('should initialize steps with mapping enabled and other steps disabled', () => {
    expect(component.steps.length).toBe(4);
    expect(component.steps[0]).toMatchObject({ value: ProcessingStep.Mapping, enabled: true });
    expect(component.steps.slice(1).every((step) => !step.enabled)).toBe(true);
  });

  it('should update activeStep when selectStep is called', () => {
    component.selectStep(ProcessingStep.BusinessRules);

    expect(component.activeStep()).toBe(ProcessingStep.BusinessRules);
  });

  it('should toggle required fields popup visibility through methods', () => {
    expect(component.isRequiredFieldsPopupOpen()).toBe(false);

    component.showRequiredFieldsPopup();
    expect(component.isRequiredFieldsPopupOpen()).toBe(true);

    component.hideRequiredFieldsPopup();
    expect(component.isRequiredFieldsPopupOpen()).toBe(false);
  });

  it('should show and hide popup on wrapper mouseenter and mouseleave', () => {
    const host = fixture.nativeElement as HTMLElement;
    const requiredFieldsWrapper = host.querySelector('.required-fields-wrapper') as HTMLDivElement;

    expect(requiredFieldsWrapper).toBeTruthy();
    expect(host.querySelector('.popup-content')).toBeNull();

    requiredFieldsWrapper.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();

    expect(component.isRequiredFieldsPopupOpen()).toBe(true);
    expect(host.querySelector('.popup-content')).toBeTruthy();

    requiredFieldsWrapper.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();

    expect(component.isRequiredFieldsPopupOpen()).toBe(false);
    expect(host.querySelector('.popup-content')).toBeNull();
  });
});
