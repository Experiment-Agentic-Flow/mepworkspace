import { signal } from "@angular/core";

export class PanelToolbarItem {
  translateKey: string;
  name: string;
  caption: string;
  panelTitle: string;
  icon: string;
  isSvgIcon: boolean = false;
  readonly isSeparator = signal(false);
  disabled = false;
  selected = false;
  visible = true;
}
