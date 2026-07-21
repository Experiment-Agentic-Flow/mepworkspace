import { CommandState } from './command-state';

export class CommandNameMap {
  name: string;
  execute: (arg?: unknown) => boolean;
  query: (commandState?: CommandState, arg?: unknown) => boolean;

  // we pass in the "this" from the executer so we can correctly invoke
  constructor(name: string, commandsThis: Object, executeName: string, queryName: string) {
    if (
      commandsThis === undefined ||
      !executeName ||
      commandsThis[executeName] === undefined ||
      typeof commandsThis[executeName] !== 'function'
    ) {
      throw new Error('CommandNameMap: commandThis[executeName] is invalid');
    }

    if (
      commandsThis === undefined ||
      !queryName ||
      commandsThis[queryName] === undefined ||
      typeof commandsThis[queryName] !== 'function'
    ) {
      throw new Error('CommandNameMap: commandThis[queryName] is invalid');
    }

    this.name = name;
    this.execute = (arg?: unknown): boolean => commandsThis[executeName](arg);
    this.query = (commandState?: CommandState, arg?: unknown): boolean => commandsThis[queryName](commandState, arg);
  }
}
