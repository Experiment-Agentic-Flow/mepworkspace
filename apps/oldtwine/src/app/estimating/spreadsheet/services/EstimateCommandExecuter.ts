import { PageComponent } from '../components/PageComponent'
import { CommandExecuter } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandExecuter'
import { CommandState } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter'

export class EstimateCommandNames {

    // Moved this to Spreadsheet since this is (for now) context sensitive based on the spreadsheet record type
    //static get NewItem(): string { return "estimate.NewItem"; }

    static get LoadMockEstimate(): string { return "estimate.LoadMockEstimate"; }
}

export class EstimateCommandExecuter extends CommandExecuter {
    constructor(
        private _pageComponent: PageComponent) {
        super("estimate", EstimateCommandNames);
    }

    // Moved this to Spreadsheet since this is (for now) context sensitive based on the spreadsheet record type
    /*
    public queryNewItem(commandState?: CommandState, arg?: any): boolean {
        let estimate = this._pageComponent.estimate;
        let isDisabled = !estimate || estimate.readOnly;
        let recType = this._pageComponent.viewState.viewRecTypeId;

        // TODO: add more types
        if (!(recType == EstRecType.EstItem || recType == EstRecType.WbsItem || recType == EstRecType.WbsType || recType == EstRecType.CostType))
            isDisabled = true;


        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    public executeNewItem(arg?: any): boolean {
        let isDisabled = !this.queryNewItem();

        if (isDisabled)
            return false;

        this._pageComponent.newItem();

        return true;
    }
    */

    public queryLoadMockEstimate(commandState?: CommandState, arg?: any): boolean {
        let estimate = this._pageComponent.estimate;
        let isDisabled = !estimate || estimate.readOnly;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    public executeLoadMockEstimate(arg?: any): boolean {
        let isDisabled = !this.queryLoadMockEstimate();

        if (isDisabled)
            return false;

        this._pageComponent.loadMockEstimate();

        return true;
    }

}
