import { CommandRouter, CommandState } from "./services/command-router"

// Other libs like ribbonbar depend on it
export class UiCommand {
    public commandState: CommandState;
    public caption: string;

    constructor(
        public name: string,   // this is the command name
        public commandRouter: CommandRouter) {

        this.name = name;
        this.commandState = new CommandState();
    }

    public get disabled(): boolean {
        return this.commandState.isDisabled;
    }

    public get checked(): boolean {
        return this.commandState.isChecked;
    }

    public get hidden(): boolean {
        return this.commandState.isHidden;
    }

    public get checkable(): boolean {
        return false;
    }

    public execute(arg?: any): boolean {
        const result = this.commandRouter.execute(this.name, arg);
        return result === undefined ? false : result;
    }

    public query(arg?: any): boolean {
        const enabled = this.commandRouter.query(this.name, this.commandState, arg);
        return enabled === undefined ? false : enabled;
    }
}
