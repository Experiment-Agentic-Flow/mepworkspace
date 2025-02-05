import { Menu } from '@mescius/wijmo.input';
import { CellType, HitTestInfo } from '@mescius/wijmo.grid';
import { UiCommand } from '../../ui-commands/ui-command';
import { CommandRouter } from 'libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router';
import { CommandInfo } from 'libs/ecui/ui-common/src/lib/components/ui-commands/services/command-info';
import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper';
import { SpreadsheetColumnCommandNames } from '../spreadsheet-command/spreadsheetcolumn-commandnames';
import { SpreadsheetRowCellCommandNames } from '../spreadsheet-command/spreadsheetrowcell-commandnames';
import { EstimateItemCommandNames } from "libs/ecui/shared/estimates/feature/src/lib/components/estimate/services/estimateitem-commandnames";
export { Menu as ContextMenu}

export class ContextMenuCommand extends UiCommand {
  protected _hitTest: HitTestInfo;
  protected _visible = true;

  constructor(
    public name: string,
    public caption: string,
    public commandRouter: CommandRouter,
    public cellType: CellType
  ) {
    super(name, commandRouter);
    if (!caption) 
      caption = name;
    this.caption = caption;
  }

  // wijmo menu items lookk for a displayMemberPath we specify to locat text for the menu ite, which can be HTML
  public get captionHtml(): string {
    let html: string;
    if (this.disabled)
      html =
        "<div style='width: 114%; color: #909090; background-color: #FFFFFF; margin-left: -12px; margin-right: 12px; margin-top: -4px; padding: 4px; padding-left: 12px; -webkit-touch-callout: none; -webkit-user-select: none; -khtml-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; cursor: default;'>" +
        this.caption +
        '</div>';
    else html = '<div>' + this.caption + '</div>';

    return html;
  }

  public get visible(): boolean {
    // TODO: Uncomment when SpreadsheetCommandExecuter is ready (ref'ed in SpreadsheetComponent)
    return this._visible; // && this.query();
  }

  // need special verion for now to work with hittest
  public execute(): boolean {
    let result = this.commandRouter.execute(this.name, this.hitTestArg);
    if (result === undefined) result = false;
    return result;
  }

  // need special verion for now to work with hittest
  public query(): boolean {
    this.commandState.setState();
    let enabled = this.commandRouter.query(this.name, this.commandState, this.hitTestArg);
    this.commandState.isDisabled = !enabled;
    if (enabled === undefined) enabled = false;
    return enabled;
  }

  hitTested(hittest: HitTestInfo) {
    this._hitTest = hittest;
    this._visible = this.cellType === hittest.cellType;
  }

  // TODO remove this when the grid finally supports column selection, because
  // then the command will not take an arg - it will inspect the grid selection and act appropriately
  public get hitTestArg(): number {
    if (this._hitTest) {
      if (this.cellType === CellType.RowHeader) return this._hitTest.row;
      else if (this.cellType === CellType.ColumnHeader) return this._hitTest.col;
    }

    return -1;
  }

  // <wj-menu #ctxMenu [hidden]="true" [itemsSource]="menuItems" [displayMemberPath]="'header'"
  //   [dropDownCssClass]="'ctx-menu'" [commandPath]="'wijmoMenuCommandObject'" [commandParameterPath]="'name'" (initialized)="menuInit(ctxMenu)" (itemClicked)="menuItemClicked(ctxMenu)">
  // </wj-menu>

  // public get wijmoMenuCommandObject() {
  //      return {
  //         executeCommand: (arg) => { return this.wijmoExecuteCommand(arg); },
  //         canExecuteCommand: (arg) => { return this.wijmoCanExecuteCommand(arg); }
  //     };
  // }

  // private wijmoExecuteCommand(param: any): boolean
  // {
  //     // wijmo calls here if you pick the menu item and it is not disabled,
  //     // but we are handling the menu click through menuItemClicked()...
  //     return true;
  // }

  // private wijmoCanExecuteCommand(param: any)
  // {
  //     // you would thing that wijmo wouldmake the menu item gray and
  //     // non-clickable, but it does not!  But it would seem that we can
  //     // make our own bit of html to display with the right css class to make it gray
  //     // https://www.grapecity.com/wijmo/docs/Topics/Input/Menu/Menu-ContextMenu
  //     // https://stackoverflow.com/questions/48789767/how-would-you-make-html-text-appear-disabled/48792775
  //     return ! this.disabled;
  // }
}

export class TwineContextMenu {
  menuItems: ContextMenuCommand[] = [];
  private hittest: HitTestInfo;
  private menu: Menu;
  public gridWrapper: FlexGridUpdatableWrapper;

  constructor(private _commandRouter: CommandRouter, private _commandInfo: CommandInfo) {
  }

  menuItemFilter: (item: ContextMenuCommand) => boolean;

  get items(): ContextMenuCommand[] {
    if (this.menuItemFilter)
      return this.menuItems.filter(item => this.menuItemFilter(item));

    return this.menuItems;
  }

  createItems() {
    this.menuItems = [];
    this.getColumnMenuCommands().forEach(name => {
      const label = this._commandInfo.getMenuLabel(name);
      this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.ColumnHeader));
    });

    this.getRowMenuCommands().forEach(name => {
      const label = this._commandInfo.getMenuLabel(name);
      this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.RowHeader));
    });

    this.getCellMenuCommands().forEach(name => {
      const label = this._commandInfo.getMenuLabel(name);
      this.menuItems.push(new ContextMenuCommand(name, label, this._commandRouter, CellType.Cell));
    });
  }

  initialize(sender: Menu) {
    this.menu = sender;
    // this.menu.addEventListener(this.menu.listBox.hostElement, 'keydown', (e: KeyboardEvent) => this.onKeyDownMenu(e));
  }

  // onKeyDownMenu(e: KeyboardEvent) {
  //   if (e.key === KeyboardEventKey.Space) {
  //     this.itemClicked(this.menu);
  //     this.menu.hide();
  //   }
  // }

  hideMenu(){
    if (this.menu) this.menu.hide();
  }

  // tslint:disable: no-bitwise
  setupGrid(gridWrapper: FlexGridUpdatableWrapper) {
    this.gridWrapper = gridWrapper;
    if (gridWrapper?.grid?.hostElement)
      gridWrapper.grid.hostElement.addEventListener('contextmenu', (e: MouseEvent) => this.onContextMenu(e));
  }

  onContextMenu(e: MouseEvent) {
    this.hittest = this.gridWrapper.grid.hitTest(e); // Store it for later use
    /* TODO: Uncomment when needed
    if (this.hittest.cellType & CellType.Cell) {
      console.log('contextmenu: Cell ' + this.hittest.row + ",  " + this.hittest.col + ", Type=" + this.hittest.cellType);
    }*/

    // TODO: fix, ideally the selection manager will do this itself
    // TODO: Uncomment this
    /*if (this.hittest.cellType === CellType.ColumnHeader) {
              gridWrapper.selectionManager.selectColumns(this.hittest.col);
          } else if (this.hittest.cellType === CellType.RowHeader) {
              gridWrapper.selectionManager.selectRows(this.hittest.row);
          }*/

    this.menuItems.forEach(i => i.hitTested(this.hittest));

    // apply a filter to show/hide items depending on the cell type
    this.menu.collectionView.filter = (item: ContextMenuCommand) => {
      // set up state for the item
      item.query();
      item.hitTested(this.hittest); // again, not sure why
      return item.visible && !item.commandState.isHidden;
    };

    if (!this.menu.collectionView.items || this.menu.collectionView.items.length === 0) {
      this.menu.hide();
    }
  }

  // itemClicked(sender: Menu) {
    // selectedItem is set only when an item is clicked, which has to be mocked in UT
    // const command = sender.selectedItem as ContextMenuCommand;
    // if (command && !command.disabled) {
    //   return command.execute();
    // }    
    // return false;
  // }

  getColumnMenuCommands() {
    const menuCommands: Array<string> = [
      SpreadsheetColumnCommandNames.InsertColumnLeft,
      SpreadsheetColumnCommandNames.InsertColumnRight,
      SpreadsheetColumnCommandNames.HideColumn,
      SpreadsheetColumnCommandNames.RemoveColumn,
      SpreadsheetColumnCommandNames.EditColumnLabel,
      SpreadsheetColumnCommandNames.EditColumnFormat,
    //];
    //const menuCommands2: Array<string> = [
      SpreadsheetColumnCommandNames.SetFrozenColumn,
      SpreadsheetColumnCommandNames.ClearFrozenColumn
    ];

    //if (environment.production)
    return menuCommands;
    
    //return [...menuCommands, ...menuCommands2];
  }

  getRowMenuCommands() {
    const menuCommands: Array<string> = [
      SpreadsheetRowCellCommandNames.ClipboardCut,
      SpreadsheetRowCellCommandNames.ClipboardCopy,
      SpreadsheetRowCellCommandNames.ClipboardPaste,
      SpreadsheetRowCellCommandNames.ClipboardPasteInsert,
      SpreadsheetRowCellCommandNames.Delete,
      EstimateItemCommandNames.EstimateItemExplorer,
      EstimateItemCommandNames.RepriceEstimateItem,
      EstimateItemCommandNames.RepriceCostLibraryItem,
      SpreadsheetRowCellCommandNames.ExpandAllRows,
      SpreadsheetRowCellCommandNames.CollapseAllRows,
      SpreadsheetRowCellCommandNames.ExpandRow,
      SpreadsheetRowCellCommandNames.CollapseRow
    ];

    return menuCommands;
  }

  getCellMenuCommands() {
    const menuCommands: Array<string> = [
      SpreadsheetRowCellCommandNames.ClipboardCut,
      SpreadsheetRowCellCommandNames.ClipboardCopy,
      SpreadsheetRowCellCommandNames.ClipboardPaste,
      SpreadsheetRowCellCommandNames.ClipboardPasteInsert,
      SpreadsheetRowCellCommandNames.Delete,
      SpreadsheetRowCellCommandNames.Filldown
    ];

    return menuCommands;
  }
}
