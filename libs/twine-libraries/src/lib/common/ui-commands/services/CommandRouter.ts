// code copied from the retired MasterCommandExecuter, which was a lousy name
// Contact Dan Roberts for further details.

import { Injectable } from '@angular/core'
import { TwineException } from './TwineException'
import { CommandExecuter, CommandNameMap } from './CommandExecuter'

// This is a first pass at a central command router. Components that are available for "commanding" using standard
// two part dotted commands (like "spreadsheet.HideColumn") can register a CommandExecuter here to process commands
// At some point may wrap this around the messaging service.

@Injectable({ providedIn: "root" })
export class CommandRouter {

    private _subExecuters: Object;
    private _changeListeners: CommandChangeListener[];
    filter: (colIndex: number, commandName: any) => boolean;

    constructor() {
        this._subExecuters = {};
        this._changeListeners = [];
    }

    public addCommandExecuter(subExecuter: CommandExecuter) {
        let key = subExecuter.commandPrefix;
        this._subExecuters[key] = subExecuter;
        subExecuter.commandRouter = this;
        subExecuter.commandStateChanged();
    }

    public removeCommandExecuter(subExecuter: CommandExecuter | string) {
        let key: string;
        if (typeof subExecuter != "string") {
            key = subExecuter.commandPrefix;
        } else {
            key = subExecuter as string;
            subExecuter = this._subExecuters[key] as CommandExecuter;
        }

        subExecuter.commandRouter = null;
        delete this._subExecuters[key];
        subExecuter.commandStateChanged();
    }

    // TODO
    public addChangeListener(listener: CommandChangeListener) {
        this._changeListeners.push(listener);
    }

    // TODO
    public removeChangeListener(listener: CommandChangeListener) {
        this._changeListeners.remove(listener);
    }

    public notifyListeners(commandPrefix: string) {// | Array<string>) {
        this._changeListeners.forEach(listener => {
            let found = !listener.commandPrefixes || listener.commandPrefixes.find(prefix => prefix == commandPrefix);
            if (found)
                listener.notify(commandPrefix);
        });
    }

    private lookupCommand(commandName: string): CommandNameMap | undefined {
        try {
            let parts = commandName.split(".");
            if (parts.length > 1) {
                let prefix = parts[0];
                let subExecuter = this._subExecuters[prefix] as CommandExecuter;
                let commandName = parts[1];
                if (subExecuter && subExecuter.commandNameMap) {
                    return subExecuter.commandNameMap.find(entry => commandName == entry.name);
                }
            }
        }
        catch (error) {
            TwineException.logException(error);
        }  

        return undefined;
    }

    // Executes the command.  We return undefined here if we cannot find the command.  The individual
    // command executers should return true if the command was executed and false if it was not 
    // (reason for not executing could be that the command is disabled).
    public execute(name: string, arg?: any): boolean | undefined {
  
        if (String.undefinedOrEmpty(name))
            return undefined;

        try {
            let command = this.lookupCommand(name);
            if (command)
                return command.execute(arg);
            
            return undefined;

        } catch (ex) {
            TwineException.logException(ex);
        }

        return false;
    }

    // Queries the command.  We return undefined here if we cannot find the command.  The individual
    // command queriers should return true if the command is enabled or false if it is disabled.  Additionally,
    // a CommandState can be passed in to get more details about the state of the command.  
    // If cannot find the command, and a commandState is passed in, we fill in the state 
    // with disabled=true, checked=false, and hidded=true
    public query(name: string, commandState?: CommandState, arg?: any): boolean | undefined {

        if (String.undefinedOrEmpty(name)) {
            if (commandState)
                commandState.setState(true, false, true);

            return undefined;
        }

        try {
            let command = this.lookupCommand(name);
            if (command)
                return command.query(commandState, arg);

            if (commandState)
                commandState.setState(true, false, true);
			
			return undefined;

        } catch (ex) {
            TwineException.logException(ex);
        }

        return false;
    }
}

export interface CommandChangeListener {
    commandPrefixes: string[] | undefined;
    notify: (commandPrefix: string) => void;
}

export class CommandState {

    constructor(
        public isDisabled: boolean = false,
        public isChecked: boolean = false,
        public isHidden: boolean = false) {

    }

    // quick one-liner to set the state values
    setState(isDisabled: boolean = false, isChecked: boolean = false, isHidden: boolean = false) {
        this.isDisabled = isDisabled;
        this.isChecked = isChecked;
        this.isHidden = isHidden;
    }
}

