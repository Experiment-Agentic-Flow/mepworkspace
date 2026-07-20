import { CommandExecuter } from './command-executer';
import { CommandNameMap } from './command-name-map';
import { CommandRouter } from './command-router';
import { CommandState } from './command-state';

class TestCommandNames {
  static get Refresh(): string {
    return 'test.Refresh';
  }
  static get NotFound(): string {
    return 'test.NotFound';
  }
  static get error(): string {
    return 'error';
  }
}

class TestCommandExecuter extends CommandExecuter {
  constructor() {
    super('test', TestCommandNames);
  }
  executeRefresh(arg?: any): boolean {
    return true;
  }
  queryRefresh(state: CommandState, arg?: any): boolean {
    return true;
  }
}

describe(CommandExecuter.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('CommandNameMap', () => {
    it('should throw when executeName is not a function on an instance commandThis', () => {
      class InstanceCommandNames {
        static get Refresh(): string {
          return 'test.Refresh';
        }
      }
      expect(() => new CommandNameMap('test', new InstanceCommandNames(), 'test.Refresh', 'test.Refresh')).toThrow(
        'CommandNameMap: commandThis[executeName] is invalid'
      );
    });

    it('should throw when executeName resolves to a non-function value on a class commandThis', () => {
      class ClassCommandNames {
        static get Refresh(): string {
          return 'test.Refresh';
        }
        static error: 'error';
      }
      expect(() => new CommandNameMap('test', ClassCommandNames, 'error', 'error')).toThrow(
        'CommandNameMap: commandThis[executeName] is invalid'
      );
    });
  });

  describe('CommandExecuter', () => {
    it('should create with empty commandNameMap when commandNames is undefined', () => {
      const executer = new CommandExecuter('test', undefined, undefined);
      expect(executer.commandNameMap).toEqual([]);
    });

    it('should build commandNameMap with matched commands when commandNames has valid execute and query methods', () => {
      const executer = new TestCommandExecuter();
      expect(executer.commandNameMap.length).toBe(1);
      expect(executer.commandNameMap[0].name).toBe('Refresh');
      expect(executer.commandNameMap[0].execute()).toBe(true);
      expect(executer.commandNameMap[0].query(new CommandState())).toBe(true);
    });

    it('should not throw when commandStateChanged is called with no router attached', () => {
      const executer = new TestCommandExecuter();
      expect(() => executer.commandStateChanged()).not.toThrow();
    });

    it('should notify the router when commandStateChanged is called with a router attached', () => {
      const executer = new TestCommandExecuter();
      const router = new CommandRouter();
      const notifySpy = jest.spyOn(router, 'notifyListeners');
      router.addCommandExecuter(executer);
      notifySpy.mockClear();

      executer.commandStateChanged();

      expect(notifySpy).toHaveBeenCalledWith('test');
    });
  });

  describe('CommandRouter', () => {
    it('should assign commandRouter on the executer when addCommandExecuter is called', () => {
      const executer = new TestCommandExecuter();
      const router = new CommandRouter();
      const notifySpy = jest.spyOn(router, 'notifyListeners');

      router.addCommandExecuter(executer);

      expect(executer.commandRouter).toBe(router);
      expect(notifySpy).toHaveBeenCalledWith('test');
    });

    it('should return undefined when execute is called with an undefined command name', () => {
      const router = new CommandRouter();
      expect(router.execute(undefined)).toBeUndefined();
    });

    it('should return undefined when execute is called with a command that has no dot separator', () => {
      const router = new CommandRouter();
      expect(router.execute('undefined')).toBeUndefined();
    });

    it('should return undefined when execute is called with an unregistered command prefix', () => {
      const router = new CommandRouter();
      expect(router.execute('test.query')).toBeUndefined();
    });

    it('should execute a registered command and return true when execute is called with a valid command', () => {
      const executer = new TestCommandExecuter();
      const router = new CommandRouter();
      router.addCommandExecuter(executer);

      const result = router.execute('test.Refresh');

      expect(result).toBe(true);
    });

    it('should emit on commandExecuted$ with the command name and result when a registered command is executed', () => {
      const executer = new TestCommandExecuter();
      const router = new CommandRouter();
      router.addCommandExecuter(executer);
      let emitted: { commandName: string; executionResult: boolean } | undefined;
      router.commandExecuted$.subscribe((val) => (emitted = val));

      router.execute('test.Refresh');

      expect(emitted).toEqual({ commandName: 'test.Refresh', executionResult: true });
    });

    it('should return undefined when query is called with an undefined command name', () => {
      const router = new CommandRouter();
      expect(router.query(undefined)).toBeUndefined();
    });

    it('should return undefined when query is called with an unregistered command prefix', () => {
      const router = new CommandRouter();
      const commandState = new CommandState();

      const result = router.query('test.query', commandState);

      expect(result).toBeUndefined();
      expect(commandState.cmdName).toBe('test.query');
      expect(commandState.isDisabled).toBeTruthy();
      expect(commandState.isHidden).toBeTruthy();
    });

    it('should return undefined when query is called with a registered prefix but command not in map', () => {
      const router = new CommandRouter();
      router.addCommandExecuter(new CommandExecuter('prefix', TestCommandNames));

      expect(router.query('prefix.query')).toBeUndefined();
    });

    it('should set commandState to disabled and hidden when query is called with a command not found in the map', () => {
      const router = new CommandRouter();
      router.addCommandExecuter(new CommandExecuter('prefix', TestCommandNames));
      const commandState = new CommandState();

      router.query('prefix.query', commandState);

      expect(commandState.cmdName).toBe('prefix.query');
      expect(commandState.isDisabled).toBeTruthy();
      expect(commandState.isHidden).toBeTruthy();
      expect(commandState.isChecked).toBeFalsy();
    });
  });

  describe('CommandState', () => {
    it('should default isDisabled, isChecked, and isHidden to false when constructed with no arguments', () => {
      const state = new CommandState();
      expect(state.isDisabled).toBeFalsy();
      expect(state.isChecked).toBeFalsy();
      expect(state.isHidden).toBeFalsy();
    });

    it('should initialize all properties when constructed with explicit arguments', () => {
      const state = new CommandState(true, true, true);
      expect(state.isDisabled).toBeTruthy();
      expect(state.isChecked).toBeTruthy();
      expect(state.isHidden).toBeTruthy();
    });

    it('should update all state properties when setState is called with explicit values', () => {
      const state = new CommandState(true, true, true);
      state.setState(true, false, false);
      expect(state.isDisabled).toBeTruthy();
      expect(state.isChecked).toBeFalsy();
      expect(state.isHidden).toBeFalsy();
    });

    it('should reset isDisabled, isChecked, and isHidden to false when setState is called with no arguments', () => {
      const state = new CommandState(true, true, true);
      state.setState();
      expect(state.isDisabled).toBeFalsy();
      expect(state.isChecked).toBeFalsy();
      expect(state.isHidden).toBeFalsy();
    });
  });
});
