import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStepName,
  FileJobStepStatus,
  TransformationSummary,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { RawDataTransformationStepComponent } from './raw-data-transformation-step.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';

describe('RawDataTransformationStepComponent', () => {
  let component: RawDataTransformationStepComponent;
  let fixture: ComponentFixture<RawDataTransformationStepComponent>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let fileProcessingJobSubject: BehaviorSubject<FileJob | null>;
  let downloadTransformationErrorReportFailureSubject: Subject<{ error: string }>;

  const mockTransformationSummary: TransformationSummary = {
    inputTotal: 100,
    dataQualityFailed: 5,
    dataQualitySucceeded: 95,
    transformationFailed: 3,
    transformationSucceeded: 92,
    outputTotal: 92,
  };

  const makeMockJob = (status: FileJobStepStatus, summary?: TransformationSummary): FileJob =>
    ({
      fileId: 'test-file-123',
      steps: [{ name: FileJobStepName.RawDataTransformation, status }],
      transformationSummary: summary,
    }) as FileJob;

  beforeEach(async () => {
    fileProcessingJobSubject = new BehaviorSubject<FileJob | null>(null);
    downloadTransformationErrorReportFailureSubject = new Subject();
    const facadeStub = {
      fileProcessingJob$: fileProcessingJobSubject.asObservable(),
      downloadTransformationErrorReportFailure$: downloadTransformationErrorReportFailureSubject.asObservable(),
      confirmTransformationSuccess$: EMPTY,
      confirmTransformationFailure$: EMPTY,
      getFile: jest.fn(),
      downloadTransformationErrorReport: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [RawDataTransformationStepComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              snapshot: {
                paramMap: {
                  get: jest.fn().mockReturnValue('test-file-123'),
                },
              },
            },
          },
        },
        { provide: FileProcessingFacade, useValue: facadeStub },
        FileProcessingToastService,
        StepStrategyRegistryService,
        FileProcessingStepLoadingService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RawDataTransformationStepComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should extract fileId from route params', () => {
      fixture.detectChanges();
      expect(component['fileId']).toBe('test-file-123');
    });
  });

  describe('totalFailedRows', () => {
    it('should return 0 when transformationSummary is null', () => {
      component.transformationSummary.set(null);
      expect(component.totalFailedRows()).toBe(0);
    });

    it('should sum dataQualityFailed and transformationFailed', () => {
      component.transformationSummary.set(mockTransformationSummary);
      expect(component.totalFailedRows()).toBe(8); // 5 + 3
    });
  });

  describe('updateJobStatus', () => {
    it('should set transformationSummary when job has summary', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      expect(component.transformationSummary()).toEqual(mockTransformationSummary);
    });

    it('should set isLoading to false when status is Completed', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      expect(component.isLoading()).toBe(false);
    });

    it('should set hasWarning to true when status is Warning', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Warning, mockTransformationSummary));

      expect(component.hasWarning()).toBe(true);
      expect(component.isLoading()).toBe(false);
    });

    it('should set hasWarning to false when status is Completed', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      expect(component.hasWarning()).toBe(false);
    });

    it('should set isLoading to true when status is Processing', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));

      expect(component.isLoading()).toBe(true);
    });

    it('should set isLoading to false when status is Failed', () => {
      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Failed, mockTransformationSummary));

      expect(component.isLoading()).toBe(false);
      expect(component.hasWarning()).toBe(false);
    });

    it('should show error toast when status is Failed', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showToastSpy = jest.spyOn(toastService, 'show');

      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Failed, mockTransformationSummary));

      expect(showToastSpy).toHaveBeenCalledWith({
        message: 'Raw Data Transformation failed.',
        type: ToastNotificationType.Error,
      });
    });

    it('should not show error toast when status is Warning', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showToastSpy = jest.spyOn(toastService, 'show');

      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Warning, mockTransformationSummary));

      expect(showToastSpy).not.toHaveBeenCalled();
    });

    it('should not show error toast when status is Completed', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showToastSpy = jest.spyOn(toastService, 'show');

      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      expect(showToastSpy).not.toHaveBeenCalled();
    });

    it('should only show error toast once when Failed status is emitted multiple times', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showToastSpy = jest.spyOn(toastService, 'show');

      fixture.detectChanges();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Failed, mockTransformationSummary));
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Failed, mockTransformationSummary));
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Failed, mockTransformationSummary));

      expect(showToastSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('polling', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should start polling when status is Processing', () => {
      fixture.detectChanges();
      mockFacade.getFile.mockClear();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));

      jest.advanceTimersByTime(10000);
      expect(mockFacade.getFile).toHaveBeenCalledWith('test-file-123');
    });

    it('should not poll when status is Completed', () => {
      fixture.detectChanges();
      mockFacade.getFile.mockClear();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      jest.advanceTimersByTime(10000);
      expect(mockFacade.getFile).not.toHaveBeenCalled();
    });

    it('should not create multiple polling intervals when Processing status emits multiple times', () => {
      fixture.detectChanges();
      mockFacade.getFile.mockClear();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));

      jest.advanceTimersByTime(10000);
      expect(mockFacade.getFile).toHaveBeenCalledTimes(1);
    });

    it('should stop polling when status changes from Processing to Completed', () => {
      fixture.detectChanges();
      mockFacade.getFile.mockClear();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));
      jest.advanceTimersByTime(10000);
      expect(mockFacade.getFile).toHaveBeenCalledTimes(1);

      mockFacade.getFile.mockClear();
      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));

      jest.advanceTimersByTime(10000);
      expect(mockFacade.getFile).not.toHaveBeenCalled();
    });

    it('should restart polling when status changes from Completed to Processing', () => {
      fixture.detectChanges();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary));
      mockFacade.getFile.mockClear();

      fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Processing));
      jest.advanceTimersByTime(10000);

      expect(mockFacade.getFile).toHaveBeenCalledWith('test-file-123');
    });
  });

  describe('fileProcessingJob signal', () => {
    it('should reflect the current job from facade', () => {
      const mockJob = makeMockJob(FileJobStepStatus.Completed, mockTransformationSummary);
      fixture.detectChanges();
      fileProcessingJobSubject.next(mockJob);

      expect(component.fileProcessingJob()).toEqual(mockJob);
    });
  });

  describe('downloadErrorReport', () => {
    it('should call facade.downloadTransformationErrorReport with fileId', () => {
      fixture.detectChanges();

      component.downloadErrorReport();

      expect(mockFacade.downloadTransformationErrorReport).toHaveBeenCalledWith('test-file-123');
    });
  });

  describe('download error subscriptions', () => {
    it('should show error toast when download fails', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      const showToastSpy = jest.spyOn(toastService, 'show');
      fixture.detectChanges();

      downloadTransformationErrorReportFailureSubject.next({ error: 'Download failed' });

      expect(showToastSpy).toHaveBeenCalledWith({
        message: 'Download failed',
        type: ToastNotificationType.Error,
      });
    });
  });

  describe('FileProcessingStepStrategy implementation', () => {
    let confirmTransformationSuccessSubject: Subject<void>;
    let confirmTransformationFailureSubject: Subject<void>;

    beforeEach(async () => {
      confirmTransformationSuccessSubject = new Subject<void>();
      confirmTransformationFailureSubject = new Subject<void>();

      const facadeStub = {
        fileProcessingJob$: fileProcessingJobSubject.asObservable(),
        downloadTransformationErrorReportFailure$: downloadTransformationErrorReportFailureSubject.asObservable(),
        confirmTransformationSuccess$: confirmTransformationSuccessSubject.asObservable(),
        confirmTransformationFailure$: confirmTransformationFailureSubject.asObservable(),
        getFile: jest.fn(),
        downloadTransformationErrorReport: jest.fn(),
        confirmTransformation: jest.fn(),
      };

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [RawDataTransformationStepComponent],
        providers: [
          {
            provide: ActivatedRoute,
            useValue: {
              parent: {
                snapshot: {
                  paramMap: {
                    get: jest.fn().mockReturnValue('test-file-123'),
                  },
                },
              },
            },
          },
          { provide: FileProcessingFacade, useValue: facadeStub },
          FileProcessingToastService,
          StepStrategyRegistryService,
          FileProcessingStepLoadingService,
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(RawDataTransformationStepComponent);
      component = fixture.componentInstance;
      mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
      fixture.detectChanges();
    });

    describe('isSaving', () => {
      it('should be false by default', () => {
        expect(component.isSaving()).toBe(false);
      });
    });

    describe('hasDraftSave', () => {
      it('should be false', () => {
        expect(component.hasDraftSave()).toBe(false);
      });
    });

    describe('isContinueDisabled', () => {
      it('should be true when isSaving is true', () => {
        component.isSaving.set(true);
        expect(component.isContinueDisabled()).toBe(true);
      });

      it('should be true when job is null', () => {
        fileProcessingJobSubject.next(null);
        fixture.detectChanges();
        expect(component.isContinueDisabled()).toBe(true);
      });

      it('should be false when step status is InProgress', () => {
        fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.InProgress));
        fixture.detectChanges();
        expect(component.isContinueDisabled()).toBe(false);
      });

      it('should be false when step status is Warning', () => {
        fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Warning));
        fixture.detectChanges();
        expect(component.isContinueDisabled()).toBe(false);
      });

      it('should be false when step status is Completed', () => {
        fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Completed));
        fixture.detectChanges();
        expect(component.isContinueDisabled()).toBe(false);
      });

      it('should be true when step status is Error', () => {
        fileProcessingJobSubject.next(makeMockJob(FileJobStepStatus.Error));
        fixture.detectChanges();
        expect(component.isContinueDisabled()).toBe(true);
      });
    });

    describe('onContinue()', () => {
      it('should set isSaving to true and call confirmTransformation', () => {
        component.onContinue();

        expect(component.isSaving()).toBe(true);
        expect(mockFacade.confirmTransformation).toHaveBeenCalledWith('test-file-123');
      });

      it('should not call confirmTransformation when fileId is null', async () => {
        TestBed.resetTestingModule();
        const facadeStub = {
          fileProcessingJob$: EMPTY,
          downloadTransformationErrorReportFailure$: EMPTY,
          confirmTransformationSuccess$: EMPTY,
          confirmTransformationFailure$: EMPTY,
          getFile: jest.fn(),
          downloadTransformationErrorReport: jest.fn(),
          confirmTransformation: jest.fn(),
        };
        await TestBed.configureTestingModule({
          imports: [RawDataTransformationStepComponent],
          providers: [
            {
              provide: ActivatedRoute,
              useValue: { parent: { snapshot: { paramMap: { get: jest.fn().mockReturnValue(null) } } } },
            },
            { provide: FileProcessingFacade, useValue: facadeStub },
            FileProcessingToastService,
            StepStrategyRegistryService,
            FileProcessingStepLoadingService,
          ],
        }).compileComponents();

        const emptyFixture = TestBed.createComponent(RawDataTransformationStepComponent);
        emptyFixture.detectChanges();
        emptyFixture.componentInstance.onContinue();

        expect(facadeStub.confirmTransformation).not.toHaveBeenCalled();
      });
    });

    describe('confirmTransformationSuccess$ subscription', () => {
      it('should set isSaving to false and notify registry on success', () => {
        const registry = TestBed.inject(StepStrategyRegistryService);
        const notifySpy = jest.spyOn(registry, 'notifySuccess');
        component.isSaving.set(true);

        confirmTransformationSuccessSubject.next();

        expect(component.isSaving()).toBe(false);
        expect(notifySpy).toHaveBeenCalled();
      });
    });

    describe('confirmTransformationFailure$ subscription', () => {
      it('should set isSaving to false on failure', () => {
        component.isSaving.set(true);

        confirmTransformationFailureSubject.next();

        expect(component.isSaving()).toBe(false);
      });
    });
  });
});
