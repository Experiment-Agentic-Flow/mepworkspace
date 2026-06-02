import { CommandRouter } from './services/command-router';
import { CommandState } from './services/command-state';
import { UiCommand } from './ui-command';

describe(UiCommand.name, () => {
  let commandRouterMock: jest.Mocked<CommandRouter>;
  let subject: UiCommand;

  beforeEach(() => {
    jest.resetAllMocks();
    commandRouterMock = {
      execute: jest.fn(),
      query: jest.fn(),
    } as unknown as jest.Mocked<CommandRouter>;
    subject = new UiCommand('testCommand', commandRouterMock);
  });

  describe('initialization', () => {
    it('should set name when constructed', () => {
      expect(subject.name).toBe('testCommand');
    });

    it('should initialize commandState with default values when constructed', () => {
      expect(subject.commandState).toBeInstanceOf(CommandState);
      expect(subject.commandState.isDisabled).toBe(false);
      expect(subject.commandState.isChecked).toBe(false);
      expect(subject.commandState.isHidden).toBe(false);
    });

    it('should expose commandRouter as public property when constructed', () => {
      expect(subject.commandRouter).toBe(commandRouterMock);
    });
  });

  describe('state getters', () => {
    it('should return false for disabled when commandState.isDisabled is false', () => {
      subject.commandState.isDisabled = false;
      expect(subject.disabled).toBe(false);
    });

    it('should return true for disabled when commandState.isDisabled is true', () => {
      subject.commandState.isDisabled = true;
      expect(subject.disabled).toBe(true);
    });

    it('should return false for checked when commandState.isChecked is false', () => {
      subject.commandState.isChecked = false;
      expect(subject.checked).toBe(false);
    });

    it('should return true for checked when commandState.isChecked is true', () => {
      subject.commandState.isChecked = true;
      expect(subject.checked).toBe(true);
    });

    it('should return false for hidden when commandState.isHidden is false', () => {
      subject.commandState.isHidden = false;
      expect(subject.hidden).toBe(false);
    });

    it('should return true for hidden when commandState.isHidden is true', () => {
      subject.commandState.isHidden = true;
      expect(subject.hidden).toBe(true);
    });

    it('should always return false for checkable', () => {
      expect(subject.checkable).toBe(false);
    });
  });

  describe('execute', () => {
    it('should call commandRouter.execute with command name and arg when executed', () => {
      commandRouterMock.execute.mockReturnValue(true);
      const result = subject.execute('someArg');
      expect(commandRouterMock.execute).toHaveBeenCalledWith('testCommand', 'someArg');
      expect(result).toBe(true);
    });

    it('should call commandRouter.execute with undefined arg when no arg is provided', () => {
      commandRouterMock.execute.mockReturnValue(true);
      subject.execute();
      expect(commandRouterMock.execute).toHaveBeenCalledWith('testCommand', undefined);
    });

    it('should return true when commandRouter.execute returns true', () => {
      commandRouterMock.execute.mockReturnValue(true);
      expect(subject.execute()).toBe(true);
    });

    it('should return false when commandRouter.execute returns false', () => {
      commandRouterMock.execute.mockReturnValue(false);
      expect(subject.execute()).toBe(false);
    });

    it('should return false when commandRouter.execute returns undefined', () => {
      commandRouterMock.execute.mockReturnValue(undefined);
      expect(subject.execute()).toBe(false);
    });
  });

  describe('query', () => {
    it('should call commandRouter.query with command name, commandState and arg when queried', () => {
      commandRouterMock.query.mockReturnValue(true);
      const result = subject.query('someArg');
      expect(commandRouterMock.query).toHaveBeenCalledWith('testCommand', subject.commandState, 'someArg');
      expect(result).toBe(true);
    });

    it('should call commandRouter.query with undefined arg when no arg is provided', () => {
      commandRouterMock.query.mockReturnValue(true);
      subject.query();
      expect(commandRouterMock.query).toHaveBeenCalledWith('testCommand', subject.commandState, undefined);
    });

    it('should return true when commandRouter.query returns true', () => {
      commandRouterMock.query.mockReturnValue(true);
      expect(subject.query()).toBe(true);
    });

    it('should return false when commandRouter.query returns false', () => {
      commandRouterMock.query.mockReturnValue(false);
      expect(subject.query()).toBe(false);
    });

    it('should return false when commandRouter.query returns undefined', () => {
      commandRouterMock.query.mockReturnValue(undefined);
      expect(subject.query()).toBe(false);
    });
  });
});
