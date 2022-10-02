// import { TranslocoService } from "@ngneat/transloco";
// import { FindCommandNames } from "./find-commandnames";

// export class ToolbarItem {
//   visible: boolean = true;
//   disabled: boolean = false;
//   checked: boolean = false;
//   toolTip: string = "";

//   constructor(public id: string, public icon: string, public cmdName: string, public isSvgIcon = false) {
//     //
//   }
// }

// export class FindToolbarHelper {
//   protected readonly _items: ToolbarItem[];
//   protected readonly _findItem: ToolbarItem;

//   get items() { return this._items.filter(it => it.visible) }
//   get findItem() { return this._findItem }

//   constructor(public translation: TranslocoService) {
//     this._findItem = new ToolbarItem('find', 'search', FindCommandNames.Find);

//     this._items = [
//       new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
//       new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
//       new ToolbarItem('findMatchCase', 'common:matchcase', FindCommandNames.FindMatchCase, true),
//       new ToolbarItem('findWholeWord', 'common:matchwholeword', FindCommandNames.FindMatchWholeWord, true),
//     ];
//   }

//   findTextInputPlaceHolder: string;
//   settingsToolTip: string;

//   changeView(viewSupportsClipboard: boolean) {
//     ['delete', 'cut', 'copy', 'paste'].forEach(id => this.getItem(id).visible = viewSupportsClipboard);
//   }

//   updateTooltips() {
//       this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");
//       this.findItem.toolTip = FindToolbarHelper.commandToToolTip(this.translation, this.findItem.cmdName);
//       this._items.forEach(item => item.toolTip = FindToolbarHelper.commandToToolTip(this.translation, item.cmdName));
//   }

//   public getItem(id: string) {
//     return this._items.mustFind(it => it.id === id);
//   }

//   private getItemByCmdName(cmdName: string) {
//     return this._items.firstOrDefault(it => it.cmdName === cmdName);
//   }


//   static commandToLabel(translation: TranslocoService, cmdName: string, extra?: string): string {
//     let tkey = "commands.labels." + cmdName;
//     if (extra)
//       tkey += "." + extra;

//     let translated = translation.translate(tkey);
//     let found = translated && translated != tkey;
//     if ( ! found && extra) {
//       tkey = "commands.labels." + cmdName;
//       translated = translation.translate(tkey);
//     }

//     return translated;
//   }

//   static commandToToolTip(translation: TranslocoService, cmdName: string, extra?: string): string {
//     let tkey = "commands.labels." + cmdName;
//     if (extra)
//       tkey += "." + extra;

//     let translated = translation.translate(tkey);
//     let found = translated && translated != tkey;
//     if ( ! found && extra) {
//       tkey = "commands.labels." + cmdName;
//       translated = translation.translate(tkey);
//     }

//     found = translated && translated != tkey;
//     if ( ! found) {
//       translated = this.commandToLabel(translation, cmdName, extra);
//     }

//     return translated;
//   }

// }

