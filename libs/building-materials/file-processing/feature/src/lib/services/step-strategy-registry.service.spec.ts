import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ComparisonProductStatus, FileProcessingStepStrategy } from '@hcworkspace/building-materials/file-processing/model';
import { DEFAULT_COMPARISON_FILTER, StepStrategyRegistryService } from './step-strategy-registry.service';

function createMockStrategy(overrides?: Partial<FileProcessingStepStrategy>): FileProcessingStepStrategy {
  return {
    isSaving: signal(false),
    isContinueDisabled: signal(false),
    hasDraftSave: signal(true),
    onContinue: jest.fn(),
    onSaveDraft: jest.fn(),
    ...overrides,
  };
}

describe('StepStrategyRegistryService', () => {
  let subject: StepStrategyRegistryService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [StepStrategyRegistryService],
    });
    subject = TestBed.inject(StepStrategyRegistryService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('currentStrategy', () => {
    it('should be null by default', () => {
      expect(subject.currentStrategy()).toBeNull();
    });

    it('should return the registered strategy after register() is called', () => {
      const strategy = createMockStrategy();

      subject.register(strategy);

      expect(subject.currentStrategy()).toBe(strategy);
    });

    it('should return null after clear() is called', () => {
      const strategy = createMockStrategy();
      subject.register(strategy);

      subject.clear();

      expect(subject.currentStrategy()).toBeNull();
    });
  });

  describe('register()', () => {
    it('should replace a previously registered strategy with the new one', () => {
      const first = createMockStrategy();
      const second = createMockStrategy();
      subject.register(first);

      subject.register(second);

      expect(subject.currentStrategy()).toBe(second);
    });
  });

  describe('clear()', () => {
    it('should be safe to call when no strategy is registered', () => {
      expect(() => subject.clear()).not.toThrow();
      expect(subject.currentStrategy()).toBeNull();
    });
  });

  describe('actionSuccess$', () => {
    it('should not emit before notifySuccess() is called', () => {
      const emitted: void[] = [];
      subject.actionSuccess$.subscribe(() => emitted.push(undefined));

      expect(emitted).toHaveLength(0);
    });

    it('should emit once when notifySuccess() is called', () => {
      const emitted: void[] = [];
      subject.actionSuccess$.subscribe(() => emitted.push(undefined));

      subject.notifySuccess();

      expect(emitted).toHaveLength(1);
    });

    it('should emit once per notifySuccess() call', () => {
      const emitted: void[] = [];
      subject.actionSuccess$.subscribe(() => emitted.push(undefined));

      subject.notifySuccess();
      subject.notifySuccess();
      subject.notifySuccess();

      expect(emitted).toHaveLength(3);
    });
  });

  describe('notifySuccess()', () => {
    it('should trigger actionSuccess$ when no strategy is registered', () => {
      const emitted: void[] = [];
      subject.actionSuccess$.subscribe(() => emitted.push(undefined));

      subject.notifySuccess();

      expect(emitted).toHaveLength(1);
    });

    it('should trigger actionSuccess$ after strategy is registered', () => {
      const emitted: void[] = [];
      subject.register(createMockStrategy());
      subject.actionSuccess$.subscribe(() => emitted.push(undefined));

      subject.notifySuccess();

      expect(emitted).toHaveLength(1);
    });
  });

  describe('comparisonStatusFilter', () => {
    it('should be an empty Set by default', () => {
      expect(subject.comparisonStatusFilter().size).toBe(0);
    });

    it('should reset to empty Set after clear()', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      subject.clear();

      expect(subject.comparisonStatusFilter().size).toBe(0);
    });
  });

  describe('activeComparisonFilter', () => {
    it('should return DEFAULT_COMPARISON_FILTER when no explicit selection', () => {
      expect(subject.activeComparisonFilter()).toBe(DEFAULT_COMPARISON_FILTER);
    });

    it('should return the explicit selection when at least one status is selected', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      const active = subject.activeComparisonFilter();
      expect(active.has(ComparisonProductStatus.New)).toBe(true);
      expect(active.size).toBe(1);
    });

    it('should fall back to DEFAULT_COMPARISON_FILTER after all statuses are deselected', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      expect(subject.activeComparisonFilter()).toBe(DEFAULT_COMPARISON_FILTER);
    });
  });

  describe('toggleComparisonStatus()', () => {
    it('should add a status when it is not in the current selection', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      expect(subject.comparisonStatusFilter().has(ComparisonProductStatus.New)).toBe(true);
    });

    it('should remove a status when it is already in the current selection', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      expect(subject.comparisonStatusFilter().has(ComparisonProductStatus.New)).toBe(false);
    });

    it('should not affect other statuses when toggling one', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);
      subject.toggleComparisonStatus(ComparisonProductStatus.Updated);

      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      expect(subject.comparisonStatusFilter().has(ComparisonProductStatus.Updated)).toBe(true);
      expect(subject.comparisonStatusFilter().has(ComparisonProductStatus.New)).toBe(false);
    });

    it('should allow all 3 statuses to be active simultaneously', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);
      subject.toggleComparisonStatus(ComparisonProductStatus.Updated);
      subject.toggleComparisonStatus(ComparisonProductStatus.Unchanged);

      const filter = subject.comparisonStatusFilter();
      expect(filter.size).toBe(3);
      expect(filter.has(ComparisonProductStatus.New)).toBe(true);
      expect(filter.has(ComparisonProductStatus.Updated)).toBe(true);
      expect(filter.has(ComparisonProductStatus.Unchanged)).toBe(true);
    });

    it('should result in an empty Set when the last selected status is toggled off', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      expect(subject.comparisonStatusFilter().size).toBe(0);
    });
  });

  describe('selectAllComparisonStatuses()', () => {
    it('should select all 3 statuses when nothing is selected', () => {
      subject.selectAllComparisonStatuses();

      const filter = subject.comparisonStatusFilter();
      expect(filter.size).toBe(3);
      expect(filter.has(ComparisonProductStatus.New)).toBe(true);
      expect(filter.has(ComparisonProductStatus.Updated)).toBe(true);
      expect(filter.has(ComparisonProductStatus.Unchanged)).toBe(true);
    });

    it('should select all 3 statuses when only some are selected', () => {
      subject.toggleComparisonStatus(ComparisonProductStatus.New);

      subject.selectAllComparisonStatuses();

      expect(subject.comparisonStatusFilter().size).toBe(3);
    });

    it('should deselect all when all 3 are already active', () => {
      subject.selectAllComparisonStatuses();

      subject.selectAllComparisonStatuses();

      expect(subject.comparisonStatusFilter().size).toBe(0);
    });

    it('should fall back to DEFAULT after deselecting all via double selectAll', () => {
      subject.selectAllComparisonStatuses();
      subject.selectAllComparisonStatuses();

      expect(subject.activeComparisonFilter()).toBe(DEFAULT_COMPARISON_FILTER);
    });
  });
});
