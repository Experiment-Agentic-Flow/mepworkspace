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
  }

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

    return menuCommands;
    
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
