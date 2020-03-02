import { format } from "wijmo/wijmo"
import { Menu } from "wijmo/wijmo.input"
import { CellType, HitTestInfo } from "wijmo/wijmo.grid"
import { UiCommand } from "libs/twine-libraries/src/lib/common/ui-commands/UiCommand"
//import { SpreadsheetCommandNames } from "../services/SpreadsheetCommandExecuter"
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { FlexGridUpdatableWrapper } from '../view/FlexGridUpdatableWrapper';

export class SpreadsheetCommandNames  {
    static get HideColumn(): string { return "spreadsheet.HideColumn"; }
    static get UnhideColumnLeft(): string { return "spreadsheet.UnhideColumnLeft"; }
    static get UnhideColumnRight(): string { return "spreadsheet.UnhideColumnRight"; }
    static get UnhideSelectedColumns(): string { return "spreadsheet.UnhideSelectedColumns"; }
    static get RemoveColumn(): string { return "spreadsheet.RemoveColumn"; }
    static get SetFrozenColumn(): string { return "spreadsheet.SetFrozenColumn"; }
    static get InsertColumnRight(): string { return "spreadsheet.InsertColumnRight"; }
    static get InsertColumnLeft(): string { return "spreadsheet.InsertColumnLeft"; }
    static get DeleteRow(): string { return "spreadsheet.DeleteRow"; }
    static get IncrementCell(): string { return "spreadsheet.IncrementCell"; }
    static get DecrementCell(): string { return "spreadsheet.DecrementCell"; }
    static get CutSelection(): string { return "spreadsheet.CutSelection"; }
    static get CopySelection(): string { return "spreadsheet.CopySelection"; }
    static get PasteSelection(): string { return "spreadsheet.PasteSelection"; }
    static get AddNewItem(): string { return "spreadsheet.AddNewItem"; }
    static get RefreshGrid(): string { return "spreadsheet.RefreshGrid"; }
    static get ShowTakeoffCalculator(): string { return "spreadsheet.ShowTakeoffCalculator"; }
}

export class ContextMenuCommand extends UiCommand {
    protected _hitTest: HitTestInfo;
    protected _visible = true;

    constructor(public name: string,
        public caption: string,
        public commandRouter: CommandRouter,
        protected cellType: CellType) {

        super(name, commandRouter);
        if (!caption)
            caption = name;
        this.caption = caption;
    }

    // menu items have a "header" which is the text to display.  Will probably want to do something more complex
    // at some point so that menu items can be displayed with a chekck box, displayed as greyed out, etc.
    public get header(): string {
        return this.caption;
    }

    public get visible(): boolean {
        // TODO: Uncomment when SpreadsheetCommandExecuter is ready (ref'ed in SpreadsheetComponent)
        return this._visible;// && this.query();
    }

    // need special verion for now to work with hittest
    public execute(): boolean {
        let result = this.commandRouter.execute(this.name, this.hitTestArg);
        return result == undefined ? false : result;
    }

    // need special verion for now to work with hittest
    public query(): boolean {
        let enabled = this.commandRouter.query(this.name, this.commandState, this.hitTestArg);
        return enabled == undefined ? false : enabled;
    }

    hitTested(hittest: HitTestInfo) {
        this._hitTest = hittest;
        this._visible = this.cellType === hittest.cellType;
    }

    // TODO remove this when the grid finally supports column selection, because
    // then the command will not take an arg - it will inspect the grid selection and act appropriately
    public get hitTestArg(): number {
        if (this._hitTest) {
            if (this.cellType == CellType.RowHeader)
                return this._hitTest.row;
            else if (this.cellType == CellType.ColumnHeader)
                return this._hitTest.col;
        }

        return -1;
    }
}

// TODO: FIX! Replace with new system.
export interface ITwineNomenItem {
    uiKey: string;
    default: string;
    nomenKey: string;
    text: string;
}

export class TwineContextMenu {
    private menuItems: Array<ContextMenuCommand>;
    private hittest: HitTestInfo;
    private menu: Menu;
    public gridWrapper: FlexGridUpdatableWrapper;

    constructor(
        private _commandRouter: CommandRouter,
        private _commandInfo: CommandInfo) {

        this.menuItems = new Array<ContextMenuCommand>();
    }

    get items(): Array<ContextMenuCommand> { return this.menuItems; }

    createItems() {

       this.getColumnMenuCommands().forEach(name => {
            let label = this._commandInfo.getMenuLabel(name);

            this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.ColumnHeader));
        });

        this.getRowMenuCommands().forEach(name => {
            let label = this._commandInfo.getMenuLabel(name);

            this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.RowHeader));
        });

        this.getCellMenuCommands().forEach(name => {
            let label = this._commandInfo.getMenuLabel(name);

            this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.Cell));
        });
    }

    initialize(sender: Menu) {
        this.menu = sender;
    }
        
    setupGrid(gridWrapper: FlexGridUpdatableWrapper) {
        this.gridWrapper = gridWrapper;
        
        gridWrapper.grid.hostElement.addEventListener("contextmenu", (e: MouseEvent) => {
            this.hittest = gridWrapper.grid.hitTest(e); // Store it for later use
            if (this.hittest.cellType & CellType.Cell) {
                console.log(format('contextmenu: Cell {row}, {col}, Type={cellType}', this.hittest));
            }

            // TODO: fix, ideally the selection manager will do this itself
            // TODO: Uncomment this
            /*if (this.hittest.cellType === CellType.ColumnHeader) {
                gridWrapper.selectionManager.selectColumns(this.hittest.col);
            } else if (this.hittest.cellType === CellType.RowHeader) {
                gridWrapper.selectionManager.selectRows(this.hittest.row);
            }*/

            this.menuItems.forEach(i => i.hitTested(this.hittest));

            // apply a filter to show/hide items depending on the cell type
            this.menu.collectionView.filter = (item: ContextMenuCommand) => item.visible;
        });
    }

    itemClicked(sender: Menu) {
        let command = sender.selectedItem as ContextMenuCommand;
        if (command){
            command.execute();
        }
    }

    getColumnMenuCommands() {
        const menuCommands: Array<string> = [
            SpreadsheetCommandNames.InsertColumnRight,
            SpreadsheetCommandNames.InsertColumnLeft,
            SpreadsheetCommandNames.HideColumn,
            SpreadsheetCommandNames.UnhideColumnRight,
            SpreadsheetCommandNames.UnhideColumnLeft,
            SpreadsheetCommandNames.UnhideSelectedColumns,
            SpreadsheetCommandNames.RemoveColumn,
            SpreadsheetCommandNames.SetFrozenColumn
        ];

        return menuCommands;
    }

    getRowMenuCommands() {
        const menuCommands: Array<string> = [
            SpreadsheetCommandNames.DeleteRow
        ];

        return menuCommands;
    }

    getCellMenuCommands() {
        const menuCommands: Array<string> = [
            SpreadsheetCommandNames.IncrementCell,
            SpreadsheetCommandNames.DecrementCell
        ];

        return menuCommands;
    }

}

