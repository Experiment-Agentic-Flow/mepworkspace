import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { FileProcessingStepStrategy } from '@hcworkspace/building-materials/file-processing/model';
import { StepStrategyRegistryService } from './step-strategy-registry.service';

function createMockStrategy(overrides?: Partial<FileProcessingStepStrategy>): FileProcessingStepStrategy {
  return {
    isSaving: signal(false),
    isContinueDisabled: signal(false),
    hasDraftSave: signal(true),
    isReadOnly: signal(false),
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
});
