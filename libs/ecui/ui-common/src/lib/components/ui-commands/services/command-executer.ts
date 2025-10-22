import { TwineException } from "@hcworkspace/ecui/utils-common";
import { CommandRouter, CommandState } from './command-router'

// How to make a new command executer
// 1) decide on a name that will represent a group of commands.  For example, Pizza
// 2) create the file PizzaCommandExecuter.ts
// 3) create the class.  The constructor requires a state object that will be used by the command to accomplish
//    their actions.  Ideally there is already some sort of state object that will meet the needs, but if not
//    you need to create one and instatiate it before you instantiate the CommandExecuter.
//    export class PizzaCommandExecuter extends CommandExecuter {
//        constructor(
//            private _someStateObject: SomeStateObject) {
//            super("pizza", PizzaCommandNames);
//        }
//
// 3) now add a class to contain the command names: PizzaCommandNames
// 4) add entries for each command, e.g
//      export class PizzaCommandNames {
//          static get ChooseCrustType(): string { return "pizza.ChooseCrustType"; }
//          static get ChooseSauceType(): string { return "pizza.ChooseSauceType"; }
//          static get Bake(): string { return "pizza.Bake"; }
//      }
//
//    The names should be PascalCase.  The value of the names should be the groupname in camelCase, which is
//    what was passed in: super("pizza", PizzaCommandNames);
//
// 5) create an execute and a query method for each command.  The method names much match the command names with
//    the prefix "execute" and "query". So for ChooseCrustType there needs to be an "executeChooseCrustType()" and a queryChooseCrustType()"
//    If you don't define those two methods for each command, an exception will be thrown when the CommandExecuter
//    is instantiated
// 6) the excute method for a command can take one optional arg of type "any".  The excuted method should return true if it was executed (not
//    that it succeeeded, just that it did get called and got past the cursory checks that the command is not disabled.  Ideally,
//    each execute method should double check if command is disabled and return false in that
//    case.  The command executers are used by the command router automatically, but can aso be called independently.
// 7) the query method takes an optional CommandState to be filled in.  The query method returns false if the command
//    is disabled.
//

export class CommandNameMap {
  name: string;
  execute: (arg?: unknown) => boolean;
  query: (commandState?: CommandState, arg?: unknown) => boolean;

  // we pass in the "this" from the executer so we can correctly invoke
  constructor(name: string, commandsThis: Object, executeName: string, queryName: string) {
      if (commandsThis === undefined || !executeName || commandsThis[executeName] === undefined || typeof commandsThis[executeName] !== "function")
          throw new Error("CommandNameMap: commandThis[executeName] is invalid");

      if (commandsThis === undefined || !queryName || commandsThis[queryName] === undefined || typeof commandsThis[queryName] !== "function")
          throw new Error("CommandNameMap: commandThis[queryName] is invalid");

      this.name = name;
      this.execute = (arg?: unknown): boolean => commandsThis[executeName](arg);
      this.query = (commandState?: CommandState, arg?: unknown): boolean => commandsThis[queryName](commandState, arg);
  }
}

export class CommandExecuter {
    commandRouter: CommandRouter | null;
    commandPrefix: string;
    commandNameMap: CommandNameMap[];

    constructor(commandPrefix: string, commandNames: Object, commandNameMap?: CommandNameMap[])
    {
        this.commandPrefix = commandPrefix;
        if (commandNameMap)
            this.commandNameMap = commandNameMap;
        else if (commandNames)
            this.commandNameMap = this.buildMap(commandNames, this);
        else
            this.commandNameMap = new Array<CommandNameMap>(); // no commands yet :(
    }

    public commandStateChanged() {
        if (this.commandRouter)
            this.commandRouter.notifyListeners(this.commandPrefix);
    }

    // This looks for function pairs of the form executeXXX and queryXXX  such that XXX is a member of input param 'commandNames'.
    // If both those function are found and match a valid name, a CommandNameMap is created to package up that functionality
    private buildMap(commandNames: Object, commandThis: Object): CommandNameMap[] {
        let errors = "";
        const commandMap = new Array<CommandNameMap>();
        const executeText = "execute";
        const queryText = "query";
        const commandNamesStringArray = Object.entries(Object.getOwnPropertyDescriptors(commandNames))
        .filter(([key, descriptor]) => typeof descriptor.get === 'function')
        .map(([key]) => key);    
        
        commandNamesStringArray.forEach(commandName => {      
            if (commandName.startsWith(this.commandPrefix + ".")) {
                const error = "CommandExecuter.buildMap() found a malformed commandNames entry:  " + commandName;
                errors += error + "\r\n";
            } else {
                const execute = commandThis[executeText + commandName];

                if (typeof execute !== "function") {
                    const error = "CommandExecuter.buildMap() did not find execute function for " + commandName + " in " + commandThis.constructor.name;
                    errors += error + "\r\n";
                } else {
                    const query = commandThis[queryText + commandName];
                    if (typeof query === "function") {
                            const map = new CommandNameMap(commandName, commandThis, executeText + commandName, queryText + commandName);
                            commandMap.push(map);
                    } else {
                        const error = "CommandExecuter.buildMap() found execute function but no matching query function for " + commandName + " in " + commandThis.constructor.name;
                        errors += error + "\r\n";
                    }
                }
            }
        });

        if (errors)
            TwineException.logException(errors);

        return commandMap;
    }
}
