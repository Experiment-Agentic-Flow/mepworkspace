import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { FilesService } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingStatusPollingService } from './file-processing-status-polling.service';

describe('FileProcessingStatusPollingService', () => {
  let service: FileProcessingStatusPollingService;
  let filesService: { getFile: jest.Mock };

  const makeJob = (overrides: Partial<FileJob> = {}): FileJob =>
    ({
      fileId: 'file-1',
      fileNo: 1,
      fileName: 'job.csv',
      manufacturerName: 'Acme',
      status: FileJobStatus.InProgress,
      activeStep: FileJobStepName.Mapping,
      steps: [
        { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing },
      ],
      priority: 'Medium' as any,
      updatedAt: '2026-01-01',
      uploadedBy: 'user@test.com',
      countries: [] as any,
      manufacturerUccNumber: '123',
      assignedTo: 'user@test.com',
      uploadedAt: '2026-01-01',
      ...overrides,
    }) as FileJob;

  beforeEach(() => {
    jest.useFakeTimers();

    filesService = {
      getFile: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        FileProcessingStatusPollingService,
        { provide: FilesService, useValue: filesService },
      ],
    });

    service = TestBed.inject(FileProcessingStatusPollingService);
  });

  afterEach(() => {
    service.stopAll();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('polls every 30 seconds for eligible files', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(30_000);

    expect(filesService.getFile).toHaveBeenCalledWith('file-1');
    expect(refreshDashboard).not.toHaveBeenCalled();
  });

  it('does not throw and does not poll when files is null', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    expect(() => service.sync(null, refreshDashboard)).not.toThrow();
    jest.advanceTimersByTime(30_000);

    expect(filesService.getFile).not.toHaveBeenCalled();
  });

  it('does not throw and does not poll when files is undefined', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    expect(() => service.sync(undefined, refreshDashboard)).not.toThrow();
    jest.advanceTimersByTime(30_000);

    expect(filesService.getFile).not.toHaveBeenCalled();
  });

  it('does not start polling for non-candidate files', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync(
      [
        makeJob({
          status: FileJobStatus.Completed,
          steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
        }),
      ],
      refreshDashboard
    );

    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile).not.toHaveBeenCalled();
  });

  it('does not restart polling when the same file stays on the same active step', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);
    service.sync([makeJob()], refreshDashboard);

    expect((service as any).pollingSubscriptions.size).toBe(1);

    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile).toHaveBeenCalledTimes(1);
  });

  it('restarts polling when the same file changes active step in sync()', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);
    expect((service as any).pollingBaselineStep.get('file-1')).toBe(FileJobStepName.Mapping);

    service.sync(
      [
        makeJob({
          activeStep: FileJobStepName.BusinessRulesConfiguration,
          steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Processing }],
        }),
      ],
      refreshDashboard
    );

    expect((service as any).pollingBaselineStep.get('file-1')).toBe(FileJobStepName.BusinessRulesConfiguration);
    expect((service as any).pollingSubscriptions.size).toBe(1);
  });

  it('stops polling for fileIds that are no longer eligible during sync()', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob({ fileId: 'file-1' })], refreshDashboard);
    service.sync([], refreshDashboard);

    expect((service as any).pollingSubscriptions.size).toBe(0);
    expect((service as any).pollingBaselineStep.size).toBe(0);
    expect((service as any).pollingLastSignature.size).toBe(0);
  });

  it('keeps polling when another step remains Processing', () => {
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          activeStep: FileJobStepName.BusinessRulesConfiguration,
          steps: [
            { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Processing },
          ],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(60_000);
    expect(filesService.getFile).toHaveBeenCalledTimes(2);
  });

  it('polls when ingestion is active step and ingestion status is InProgress', () => {
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          activeStep: FileJobStepName.Ingestion,
          steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.InProgress }],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync(
      [
        makeJob({
          activeStep: FileJobStepName.Ingestion,
          steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.InProgress }],
        }),
      ],
      refreshDashboard
    );

    jest.advanceTimersByTime(30_000);

    expect(filesService.getFile).toHaveBeenCalledWith('file-1');
  });

  it('keeps polling when active step advances but a step is still Processing', () => {
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          activeStep: FileJobStepName.BusinessRulesConfiguration,
          steps: [
            { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Processing },
          ],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(60_000);
    expect(filesService.getFile).toHaveBeenCalledTimes(2);
    expect(refreshDashboard).toHaveBeenCalled();
  });

  it('stops polling when no step remains Processing and ingestion is not InProgress', () => {
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          steps: [
            { name: FileJobStepName.Ingestion, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress },
          ],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(30_000);
    expect(refreshDashboard).toHaveBeenCalled();

    const callsAfterFirstTick = filesService.getFile.mock.calls.length;
    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile.mock.calls.length).toBe(callsAfterFirstTick);
  });

  it('stops polling when file reaches a terminal status', () => {
    filesService.getFile.mockReturnValue(of(makeJob({ status: FileJobStatus.Completed })));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(30_000);

    expect(refreshDashboard).toHaveBeenCalled();
    const callsAfterFirstTick = filesService.getFile.mock.calls.length;
    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile.mock.calls.length).toBe(callsAfterFirstTick);
  });

  it('keeps polling when state does not change and stop condition is false', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);

    jest.advanceTimersByTime(60_000);

    expect(filesService.getFile).toHaveBeenCalledTimes(2);
    expect(refreshDashboard).not.toHaveBeenCalled();
  });

  it('swallows polling request errors and continues polling later', () => {
    filesService.getFile
      .mockReturnValueOnce(throwError(() => new Error('boom')))
      .mockReturnValueOnce(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);

    expect(() => jest.advanceTimersByTime(30_000)).not.toThrow();
    expect(refreshDashboard).not.toHaveBeenCalled();

    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile).toHaveBeenCalledTimes(2);
  });

  it('stops all polling subscriptions on stopAll()', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));
    const refreshDashboard = jest.fn();

    service.sync([makeJob()], refreshDashboard);
    jest.advanceTimersByTime(30_000);

    const callsBeforeStopAll = filesService.getFile.mock.calls.length;
    service.stopAll();
    jest.advanceTimersByTime(60_000);

    expect(filesService.getFile.mock.calls.length).toBe(callsBeforeStopAll);
  });

  it('clears all tracking maps in stopAll()', () => {
    filesService.getFile.mockReturnValue(of(makeJob()));

    service.sync([makeJob()], jest.fn());
    service.stopAll();

    expect((service as any).pollingSubscriptions.size).toBe(0);
    expect((service as any).pollingBaselineStep.size).toBe(0);
    expect((service as any).pollingLastSignature.size).toBe(0);
  });

  it('returns false from isPollingCandidate when active step is missing', () => {
    expect((service as any).isPollingCandidate(makeJob({ activeStep: null }))).toBe(false);
  });

  it('returns false from isPollingCandidate when active step status is neither Processing nor InProgress', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
        })
      )
    ).toBe(false);
  });

  it('returns false from isPollingCandidate when no step is Processing and non-ingestion active step is InProgress', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
        })
      )
    ).toBe(false);
  });

  it('returns true from isPollingCandidate when any step is Processing', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          activeStep: FileJobStepName.BusinessRulesConfiguration,
          steps: [
            { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
            { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Processing },
          ],
        })
      )
    ).toBe(true);
  });

  it('returns true from isPollingCandidate when ingestion active step status is InProgress', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          activeStep: FileJobStepName.Ingestion,
          steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.InProgress }],
        })
      )
    ).toBe(true);
  });

  it('returns true from shouldStopPolling when no baseline step is tracked', () => {
    expect((service as any).shouldStopPolling('missing-id', makeJob())).toBe(true);
  });

  it('returns true from shouldStopPolling when active step changes from baseline', () => {
    (service as any).pollingBaselineStep.set('file-1', FileJobStepName.Mapping);

    const updatedFile = makeJob({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [
        { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
        { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.NotStarted },
      ],
    });

    expect((service as any).shouldStopPolling('file-1', updatedFile)).toBe(true);
  });

  it('returns false from hasStateChanged when signature is unchanged', () => {
    (service as any).pollingLastSignature.set('file-1', (service as any).createPollingSignature(makeJob()));

    expect((service as any).hasStateChanged('file-1', makeJob())).toBe(false);
  });

  it('creates polling signature with empty activeStep/status values when activeStep is missing', () => {
    expect((service as any).createPollingSignature(makeJob({ activeStep: null }))).toBe('InProgress||');
  });

  it('returns undefined active step status when activeStep is missing', () => {
    expect((service as any).getActiveStepStatus(makeJob({ activeStep: null }))).toBeUndefined();
  });

  it('returns undefined step status when step is not found', () => {
    expect(
      (service as any).getStepStatus(
        makeJob({ steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Processing }] }),
        FileJobStepName.BusinessRulesConfiguration
      )
    ).toBeUndefined();
  });

  it('returns correct values from isTerminalStatus', () => {
    expect((service as any).isTerminalStatus(FileJobStatus.Completed)).toBe(true);
    expect((service as any).isTerminalStatus(FileJobStatus.Failed)).toBe(true);
    expect((service as any).isTerminalStatus(FileJobStatus.InProgress)).toBe(false);
  });

  it('returns true from isPollingCandidate when active step is MatchingAndComparison and step status is Processing', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
        })
      )
    ).toBe(true);
  });

  it('returns false from isPollingCandidate when active step is MatchingAndComparison but step status is InProgress', () => {
    expect(
      (service as any).isPollingCandidate(
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
        })
      )
    ).toBe(false);
  });

  it('returns false from shouldStopPolling when baseline step is MatchingAndComparison and step status is Completed', () => {
    (service as any).pollingBaselineStep.set('file-1', FileJobStepName.MatchingAndComparison);

    const file = makeJob({
      activeStep: FileJobStepName.MatchingAndComparison,
      steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Completed }],
    });

    expect((service as any).shouldStopPolling('file-1', file)).toBe(false);
  });

  it('returns true from shouldStopPolling when baseline step is MatchingAndComparison and step status is not Completed', () => {
    (service as any).pollingBaselineStep.set('file-1', FileJobStepName.MatchingAndComparison);

    const file = makeJob({
      activeStep: FileJobStepName.MatchingAndComparison,
      steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
    });

    expect((service as any).shouldStopPolling('file-1', file)).toBe(true);
  });

  it('keeps polling when MatchingAndComparison step is Processing', () => {
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync(
      [
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
        }),
      ],
      refreshDashboard
    );

    jest.advanceTimersByTime(60_000);
    expect(filesService.getFile).toHaveBeenCalledTimes(2);
  });

  it('stops polling when MatchingAndComparison step transitions from Completed to a non-Completed status (active step changes)', () => {
    (service as any).pollingBaselineStep.set('file-1', FileJobStepName.MatchingAndComparison);
    filesService.getFile.mockReturnValue(
      of(
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
        })
      )
    );

    const refreshDashboard = jest.fn();
    service.sync(
      [
        makeJob({
          activeStep: FileJobStepName.MatchingAndComparison,
          steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
        }),
      ],
      refreshDashboard
    );

    jest.advanceTimersByTime(30_000);
    expect(refreshDashboard).toHaveBeenCalled();

    const callsAfterFirstTick = filesService.getFile.mock.calls.length;
    jest.advanceTimersByTime(30_000);
    expect(filesService.getFile.mock.calls.length).toBe(callsAfterFirstTick);
  });

  describe('checkForComparisonCompletion (via sync onComparisonCompleted)', () => {
    const makeComparisonJob = (status: FileJobStepStatus) =>
      makeJob({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status }],
      });

    it('does not call onComparisonCompleted on first sight of a file (no previous state)', () => {
      const onComparisonCompleted = jest.fn();

      service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn(), onComparisonCompleted);

      expect(onComparisonCompleted).not.toHaveBeenCalled();
    });

    it('does not call onComparisonCompleted when status has not changed', () => {
      const onComparisonCompleted = jest.fn();

      service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn(), onComparisonCompleted);
      service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn(), onComparisonCompleted);

      expect(onComparisonCompleted).not.toHaveBeenCalled();
    });

    it('calls onComparisonCompleted when MatchingAndComparison transitions from Processing to Completed', () => {
      const onComparisonCompleted = jest.fn();

      service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn(), onComparisonCompleted);
      service.sync([makeComparisonJob(FileJobStepStatus.Completed)], jest.fn(), onComparisonCompleted);

      expect(onComparisonCompleted).toHaveBeenCalledTimes(1);
      expect(onComparisonCompleted).toHaveBeenCalledWith(makeComparisonJob(FileJobStepStatus.Completed));
    });

    it('does not call onComparisonCompleted when transitioning from InProgress to Completed (not Processing)', () => {
      const onComparisonCompleted = jest.fn();

      service.sync([makeComparisonJob(FileJobStepStatus.InProgress)], jest.fn(), onComparisonCompleted);
      service.sync([makeComparisonJob(FileJobStepStatus.Completed)], jest.fn(), onComparisonCompleted);

      expect(onComparisonCompleted).not.toHaveBeenCalled();
    });

    it('does not call onComparisonCompleted when status changes but is not Completed', () => {
      const onComparisonCompleted = jest.fn();

      service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn(), onComparisonCompleted);
      service.sync([makeComparisonJob(FileJobStepStatus.InProgress)], jest.fn(), onComparisonCompleted);

      expect(onComparisonCompleted).not.toHaveBeenCalled();
    });

    it('does not call onComparisonCompleted when no onComparisonCompleted callback is provided', () => {
      // Should not throw and previousComparisonStatus should remain empty
      expect(() => {
        service.sync([makeComparisonJob(FileJobStepStatus.Processing)], jest.fn());
        service.sync([makeComparisonJob(FileJobStepStatus.Completed)], jest.fn());
      }).not.toThrow();
    });

    it('tracks multiple files independently', () => {
      const file1 = makeComparisonJob(FileJobStepStatus.Processing);
      const file2 = { ...makeComparisonJob(FileJobStepStatus.Processing), fileId: 'file-2' };
      const onComparisonCompleted = jest.fn();

      service.sync([file1, file2], jest.fn(), onComparisonCompleted);
      service.sync(
        [
          { ...file1, steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Completed }] },
          file2,
        ],
        jest.fn(),
        onComparisonCompleted,
      );

      expect(onComparisonCompleted).toHaveBeenCalledTimes(1);
      expect(onComparisonCompleted.mock.calls[0][0].fileId).toBe('file-1');
    });
  });

  it('clears previousComparisonStatus in stopAll()', () => {
    const onComparisonCompleted = jest.fn();
    service.sync(
      [makeJob({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Processing }],
      })],
      jest.fn(),
      onComparisonCompleted,
    );

    expect((service as any).previousComparisonStatus.size).toBe(1);

    service.stopAll();

    expect((service as any).previousComparisonStatus.size).toBe(0);
  });
});
