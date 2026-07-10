import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { FileProcessingPermissionService } from './file-processing-permission.service';
import { FileProcessingStepStateService } from './file-processing-step-state.service';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileJob } from '@hcworkspace/building-materials/file-processing/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('FileProcessingPermissionService', () => {
  let service: FileProcessingPermissionService;
  let userName$: BehaviorSubject<string>;
  let fileProcessingJob$: BehaviorSubject<FileJob | null>;
  let mockStepStateService: { isStepCompleted: jest.Mock };

  const createMockFileJob = (assignedTo: string): FileJob =>
    ({
      id: 'test-file-id',
      assignedTo,
    }) as FileJob;

  beforeEach(() => {
    userName$ = new BehaviorSubject<string>('');
    fileProcessingJob$ = new BehaviorSubject<FileJob | null>(null);
    mockStepStateService = {
      isStepCompleted: jest.fn().mockReturnValue(false),
    };

    TestBed.configureTestingModule({
      providers: [
        FileProcessingPermissionService,
        { provide: MepAuthenticateFacade, useValue: { userName$: userName$.asObservable() } },
        { provide: FileProcessingFacade, useValue: { fileProcessingJob$: fileProcessingJob$.asObservable() } },
        { provide: FileProcessingStepStateService, useValue: mockStepStateService },
      ],
    });
    service = TestBed.inject(FileProcessingPermissionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('canEdit', () => {
    describe('when user is not assigned', () => {
      it('should return true when step is not completed', () => {
        userName$.next('other@example.com');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(false);

        expect(service.canEdit()).toBe(true);
      });

      it('should return false when step is completed', () => {
        userName$.next('other@example.com');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(true);

        expect(service.canEdit()).toBe(false);
      });
    });

    describe('when user is assigned', () => {
      it('should return true when step is not completed', () => {
        userName$.next('assigned@example.com');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(false);

        expect(service.canEdit()).toBe(true);
      });

      it('should return true when step is completed', () => {
        userName$.next('assigned@example.com');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(true);

        expect(service.canEdit()).toBe(true);
      });

      it('should match case-insensitively', () => {
        userName$.next('ASSIGNED@EXAMPLE.COM');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(true);

        expect(service.canEdit()).toBe(true);
      });
    });

    describe('when user or job is missing', () => {
      it('should return true when userEmail is empty and step not completed', () => {
        userName$.next('');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(false);

        expect(service.canEdit()).toBe(true);
      });

      it('should return false when userEmail is empty and step is completed', () => {
        userName$.next('');
        fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
        mockStepStateService.isStepCompleted.mockReturnValue(true);

        expect(service.canEdit()).toBe(false);
      });

      it('should return true when job is null and step not completed', () => {
        userName$.next('user@example.com');
        fileProcessingJob$.next(null);
        mockStepStateService.isStepCompleted.mockReturnValue(false);

        expect(service.canEdit()).toBe(true);
      });

      it('should return false when job is null and step is completed', () => {
        userName$.next('user@example.com');
        fileProcessingJob$.next(null);
        mockStepStateService.isStepCompleted.mockReturnValue(true);

        expect(service.canEdit()).toBe(false);
      });
    });
  });

  describe('isReadOnly', () => {
    it('should return false when canEdit is true', () => {
      userName$.next('assigned@example.com');
      fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
      mockStepStateService.isStepCompleted.mockReturnValue(false);

      expect(service.isReadOnly()).toBe(false);
    });

    it('should return true when canEdit is false', () => {
      userName$.next('other@example.com');
      fileProcessingJob$.next(createMockFileJob('assigned@example.com'));
      mockStepStateService.isStepCompleted.mockReturnValue(true);

      expect(service.isReadOnly()).toBe(true);
    });

    it('should be the inverse of canEdit', () => {
      userName$.next('user@example.com');
      fileProcessingJob$.next(createMockFileJob('assigned@example.com'));

      mockStepStateService.isStepCompleted.mockReturnValue(false);
      expect(service.canEdit()).toBe(!service.isReadOnly());

      mockStepStateService.isStepCompleted.mockReturnValue(true);
      expect(service.canEdit()).toBe(!service.isReadOnly());
    });
  });
});
