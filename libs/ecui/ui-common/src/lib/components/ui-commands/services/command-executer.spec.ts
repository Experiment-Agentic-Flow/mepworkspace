import { TestBed } from '@angular/core/testing';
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
  describe('CommandNameMap', () => {
    describe('constructor', () => {
      it('should throw when command handlers are invalid', () => {
        class TestCommandNamesMap {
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
        let commandNameMap;
        expect(
          () => (commandNameMap = new CommandNameMap('test', new TestCommandNamesMap(), 'test.Refresh', 'test.Refresh'))
        ).toThrow('CommandNameMap: commandThis[executeName] is invalid');
        class TestCommandNamesMap1 {
          static get Refresh(): string {
            return 'test.Refresh';
          }
          static get NotFound(): string {
            return 'test.NotFound';
          }
          static error: 'error';
        }

        expect(() => (commandNameMap = new CommandNameMap('test', TestCommandNamesMap1, 'error', 'error'))).toThrow(
          'CommandNameMap: commandThis[executeName] is invalid'
        );
      });
    });
  });

  describe('general', () => {
    it('should execute registered commands', () => {
      const executer = new TestCommandExecuter();
      expect(executer).toBeDefined();

      executer.commandStateChanged();

      const router = new CommandRouter();
      expect(router).toBeDefined();

      router.addCommandExecuter(executer);
      expect(executer.commandRouter).toBeDefined();

      expect(router.execute(undefined)).toBeUndefined();
      expect(router.execute('undefined')).toBeUndefined();
      expect(router.execute('test.Refresh')).toBeTruthy();

      const cmmnd = new CommandExecuter('test', undefined, undefined);
      expect(executer).toBeDefined();
    });

    it('create and execute command', () => {
      let cmmndState = new CommandState();
      cmmndState.setState();

      cmmndState = new CommandState(true, true, true);
      cmmndState.setState(true, false, false);
      expect(cmmndState.isHidden).toBeFalsy();
      expect(cmmndState.isChecked).toBeFalsy();
      expect(cmmndState.isDisabled).toBeTruthy();

      const cmmndRouter = new CommandRouter();
      cmmndRouter.addCommandExecuter(new CommandExecuter('prefix', TestCommandNames));
      expect(cmmndRouter.execute('test.query')).toBeFalsy();
      expect(cmmndRouter.execute('prefix.query')).toBeFalsy();

      expect(cmmndRouter.query(undefined)).toBeUndefined();

      expect(cmmndRouter.query('test.query')).toBeFalsy();
      expect(cmmndRouter.query('prefix.query', cmmndState)).toBeFalsy();
    });
  });
});
