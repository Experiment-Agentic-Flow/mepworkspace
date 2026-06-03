import { CellType, HitTestInfo } from '@mescius/wijmo.grid';
import { CommandRouter, UiCommand } from '@hcworkspace/ecui/ui-common';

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
    if (!caption) {
      caption = name;
    }
    this.caption = caption;
  }

  // wijmo menu items lookk for a displayMemberPath we specify to locat text for the menu ite, which can be HTML
  public get captionHtml(): string {
    let html: string;
    if (this.disabled) {
      html =
        "<div style='width: 114%; color: #909090; background-color: #FFFFFF; margin-left: -12px; margin-right: 12px; margin-top: -4px; padding: 4px; padding-left: 12px; -webkit-touch-callout: none; -webkit-user-select: none; -khtml-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; cursor: default;'>" +
        this.caption +
        '</div>';
    } else {
      html = '<div>' + this.caption + '</div>';
    }

    return html;
  }

  public get visible(): boolean {
    // TODO: Uncomment when SpreadsheetCommandExecuter is ready (ref'ed in SpreadsheetComponent)
    return this._visible; // && this.query();
  }

  hitTested(hittest: HitTestInfo) {
    this._hitTest = hittest;
    this._visible = this.cellType === hittest.cellType;
  }
}
