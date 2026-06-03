import { signal } from "@angular/core";

export class ToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = "";
  readonly isSeparator = signal(false);
  pressedIcon: string;
  constructor(
    public id: string,
    public icon: string,
    public cmdName: string,
    public isSvgIcon = false,
    public isCheckable = false) {
  }

  static createSeparator(id: string): ToolbarItem {
    const toolbarItem = new ToolbarItem(id, '', '');
    toolbarItem.isSeparator.set(true);
    return toolbarItem;
  }

  withPressedIcon(pressedIcon: string): ToolbarItem {
    this.pressedIcon = pressedIcon;
    return this;
  }
}
