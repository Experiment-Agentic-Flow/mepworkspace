import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";

import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy"
import { SpreadsheetCommandNames } from "../services/SpreadsheetCommandExecuter"
import { EstimateCommandNames } from "../services/EstimateCommandExecuter"
import { CommandRouter } from "../../../../../../../libs/twine-libraries/src/lib/common/services/CommandRouter"
import { CommandInfo } from "../../../../../../../libs/twine-libraries/src/lib/common/services/CommandInfo"
import { RibbonMenuCommand, RibbonButtonCommand, RibbonDropDownCommand, MenuGroup, RibbonColorPickerCommand } from "../../../../../../../libs/twine-libraries/src/lib/common/ribbonbar/RibbonCommands"
import { MoreComponent } from "../../../../../../../libs/twine-libraries/src/lib/common/ribbonbar/MoreComponent"
import { ViewInfoLoader } from "../services/ViewInfoLoader"

// for the viewInfoList combo
// TODO rework this, we are moving the combo temporarily
import { ViewState } from "../view/ViewState"
import { ViewEditorMessages } from "../Messages"

import { MessageService } from "../../../../common/messaging/MessageService"
import { WindowProvider } from "../../../../common/utilities/WindowProvider"
import { LocalizationManager } from "../../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

// Ribbon = Menu + tool bars
// It's similar to Office's ribbon bar, with both menu and tool bars. Also similar to Google's with "Last edit..." in menu bar, and More on tool bar.
@Component({
    selector: "twine-menu",
    templateUrl: "./MenuComponent.html",
    // It would be nice to just use a root path in styleUrls, but https://github.com/angular/angular/issues/4974
    styleUrls: [
        "../../../../common/styles/menu.css"
    ]
})
export class MenuComponent implements OnInit, AfterViewInit {

    // For some reason, _toolbar.position() or innerWidth() does not exist on type 'HTMLElement'
    //@ViewChild("toolbar") _toolbar: HTMLElement;
    @ViewChild(MoreComponent) moreComponent: MoreComponent;

    private _items = new Array<RibbonMenuCommand>();
    private _refresh: boolean;

    // Name-key tuple
    public viewInfoNames: Array<[string,string]> = [];

    constructor(
        private readonly _multiUserManager: SpreadsheetUserManager,
        private readonly _commandRouter: CommandRouter,
        private readonly _commandInfo: CommandInfo,
        // for the viewInfoList combo
        // TODO rework this, we are moving the combo temporarily
        private readonly _viewState: ViewState,
        private readonly _viewInfoLoader: ViewInfoLoader,
        private readonly _messageService: MessageService,
        private readonly _window: WindowProvider,
        private readonly locMgr: LocalizationManager) {

        this._multiUserManager.onUserJoined$.subscribe(user => this.delayLayout(250));
        this._multiUserManager.onUserLeft$.subscribe(() => this.delayLayout(250));
        _commandRouter.addChangeListener({ commandPrefixes: undefined, notify: (prefix: string) => { this.notifyCommandStateChanges(prefix); } });
        // set the state of the command
        this.notifyCommandStateChanges(null);

        // for the viewInfoList combo
        this._viewInfoLoader.viewInfoList$.subscribe(
            data => {
                const names: [string,string][] = [];
                data.forEach(vi => {
                    // Store view's name AND key
                    const tuple: [string, string] = [vi.name, vi.key];
                    names.push(tuple);
                });
                this.viewInfoNames = names;

                this.selectedViewInfoName = names.length > 0 ? names[0][0] : "";
            },
            error => {
                console.log(error);
            });

        // This seems like a bit of a hack, will want to rethink this at some point
        this._viewInfoLoader.viewInfoListKick();
    }

    private notifyCommandStateChanges(prefix: string | null) {
        if (this._items) {
            this._items.forEach((item) => {
                if (item.groups) {
                    item.groups.forEach((group) => {
                        if (group.items) {
                            group.items.forEach(item2 => {
                                if (prefix == null|| item2.name.startsWith(prefix + "."))
                                    item2.query();
                            });
                        }
                    });
                }
            });
        }
    }

    get items(): Array<RibbonMenuCommand> {
        return this._items;
    }

    // There is always a value selected, so use .mustFind method.
    get selectedItem(): RibbonMenuCommand {
        return this._items.mustFind(i => i.selected);
    }

    // TODO: FIX! I changed this to "" instead of null.
    // If it should be null, the the type needs to be string | null
    // and several  other places will need changing to match.
    get selectedViewInfoName(): string {
        if (this._refresh)
            return "";

        const viewInfo = this._viewState.getViewInfo();
        if (viewInfo == null)
            return "";

        return viewInfo.name;
    }

    set selectedViewInfoName(value: string) {

        if (value === "@") {
            this._messageService.sendMessage({
                id: "",
                type: ViewEditorMessages.show,
                content: null
            });

            // Since the edit option can't actually be selected, we want the select
            // box to stay on its previous value.  This forces it to do that, otherwise
            // the edit option will be shown in the selected box.
            // NOTE: There is probably a better way to do this in angular,
            // but I don't know what it is yet.
            setTimeout(() => this._refresh = true);
            setTimeout(() => this._refresh = false);

        } else if (value !== "-") {

            if (this.viewInfoNames.any(vi => vi[0] == value)) {
                let viewInfo = this._viewInfoLoader.getByName(value);
                this._viewState.setViewInfo(viewInfo);
            }
        }
    }

    ngOnInit() {
        // TypeScript strings of MockData can be set here (or in SpreadsheetComponent's)
        if (!this._commandInfo.entries)
            MenuComponent.createEntries(this._commandInfo);
        // Below needs above
        this.createItems();
    }

    ngAfterViewInit() {
        if (this.moreComponent == null)
            throw "Missing MoreComponent named 'moreComponent'";

        this.delayRefresh(500);
    }

    // delay in ms
    private delayRefresh(delay: number) {
        // Give binding a bit time
        setTimeout(() => {
            this.updateGroupWidths();
            this.layoutToolbar();
        }, delay);
    }

    private updateGroupWidths() {
        if (this.selectedItem && this.selectedItem.groups) {
            const children = $("#toolbar").find("> div");

            if (children) {
                for (let index = 0; index < this.selectedItem.groups.length; index++) {
                    this.selectedItem.groups[index].width = children[index].offsetWidth;
                }
            }
        }
    }

    private _resizeTimer = 0;

    onResize() {
        this.delayLayout(250);
    }

    private layoutToolbar() {
        // Hide popup if visible
        this.moreComponent.hide(2);

        // and move groups back for now
        if (this.moreComponent.moreGroups.length > 0)
            this.moreComponent.moveGroups(this.selectedItem.groups);

        // Required or: Type 'number' is not assignable to type 'never'.
        const toMove = [] as number[];

        // Check groups to move
        if (this.selectedItem.groups && this.selectedItem.groups.length > 0) {
            const rightGroup = $("#rightGroup");
            const toolbar = $("#toolbar");

            let curLeft = toolbar.position().left;
            const maxLeft = curLeft + Object.defaultIfUndefined<number>(toolbar.innerWidth(), 0) - Object.defaultIfUndefined<number>(rightGroup.innerWidth(), 0);

            // Find out groups clipped by More
            for (let index = 0; index < this.selectedItem.groups.length; index++) {
                const group = this.selectedItem.groups[index];
                const width = group.width;
                group.clipped = (width + curLeft > maxLeft) || (curLeft > maxLeft);

                if (group.clipped) {
                    toMove.splice(0, 0, index);
                    this.moreComponent.moreGroups.push(group);
                }

                curLeft += width;
            };
        }

        if (this.moreComponent.moreGroups.length > 0) {
            this.moreComponent.show();
            // Move groups to More
            toMove.forEach(index => {
                this.selectedItem.groups.removeAtIndex(index);
            });
        } else
            this.moreComponent.hide(3);
    }

    private delayLayout(delay: number) {
        // Give it a bit time
        // Resize throttling: http://bencentra.com/code/2015/02/27/optimizing-window-resize.html
        clearTimeout(this._resizeTimer);
        this._resizeTimer = this._window.setTimeout(() => this.layoutToolbar(), delay);
    }

    moreGroups = new Array<MenuGroup>();

    onMenuClicked(menuId: string) {
        let item = this._items.firstOrDefault(m => m.selected);
        if (item) {
            if (item.name === menuId)
                return;

            item.selected = false;
            // Add groups back
            if (this.moreComponent.moreGroups.length > 0) {
                this.moreComponent.moveGroups(item.groups);

                // Hide More and popup
                this.moreComponent.hide(3);
            }
        }

        item = this._items.firstOrDefault(m => m.name === menuId);
        if (item) {
            item.selected = true;
            this.delayRefresh(500);
        }
    }

    private nomenItems: any[];

    private createItems() {
        this.nomenItems = [
            { uiKey: "menu_Home", default: LocalizationManager.getElementText("MenuComponent_Home"), nomenKey: "", text: "" },
            { uiKey: "menu_Edit", default: LocalizationManager.getElementText("MenuComponent_Edit"), nomenKey: "", text: "" },
            { uiKey: "menu_View", default: LocalizationManager.getElementText("MenuComponent_View"), nomenKey: "", text: "" },
            { uiKey: "menu_Tables", default: LocalizationManager.getElementText("MenuComponent_Tables"), nomenKey: "", text: "" },
            { uiKey: "menu_Tools", default: LocalizationManager.getElementText("MenuComponent_Tools"), nomenKey: "", text: "" },
            { uiKey: "menu_Database", default: LocalizationManager.getElementText("MenuComponent_Database"), nomenKey: "", text: "" },
            { uiKey: "menu_Reports", default: LocalizationManager.getElementText("MenuComponent_Reports"), nomenKey: "", text: "" },
            { uiKey: "menu_Home_Font", default: LocalizationManager.getElementText("MenuComponent_Font"), nomenKey: "", text: "" },
            { uiKey: "menu_Home_More", default: LocalizationManager.getElementText("MenuComponent_More"), nomenKey: "", text: "" },   // It's independent from the rest
            { uiKey: "menu_View_Columns", default: LocalizationManager.getElementText("MenuComponent_Columns"), nomenKey: "", text: "" },
            { uiKey: "menu_View_InsertLeft", default: LocalizationManager.getElementText("Generic_InsertLeft"), nomenKey: "", text: "" },
            { uiKey: "menu_View_InsertRight", default: LocalizationManager.getElementText("Generic_InsertRight"), nomenKey: "", text: "" },
            { uiKey: "menu_View_Remove", default: LocalizationManager.getElementText("Generic_Remove"), nomenKey: "", text: "" },
            { uiKey: "menu_View_Hide", default: LocalizationManager.getElementText("Generic_Hide"), nomenKey: "", text: "" }
        ];

        [
            LocalizationManager.getElementText("MenuComponent_Home"),
            LocalizationManager.getElementText("MenuComponent_Edit"),
            LocalizationManager.getElementText("MenuComponent_View"),
            LocalizationManager.getElementText("MenuComponent_Tables"),
            LocalizationManager.getElementText("MenuComponent_Tools"),
            LocalizationManager.getElementText("MenuComponent_Database"),
            LocalizationManager.getElementText("MenuComponent_Reports")
        ].forEach(name => {
            const ni = this.nomenItems.find(n => n.default === name);
            if (ni) {
                this._items.push(new RibbonMenuCommand(ni.uiKey, this._commandRouter, {
                    // Use name for now
                    // TODO: Use ni.text when ngOnInit is resolved
                    caption: name,
                    selected: false
                }));
            }
        });

        let item = this.getMenuItem("menu_Home");
        item.selected = true;

        let group = item.addGroupByName("group0");
        group.items = [
            // <!-- For IE 11, undo/redo -->
            /*
                            new UndoRedoCommand("undo", this._commandRouter, { icon: "&#xE166;" }),
                            new UndoRedoCommand("redo", this._commandRouter, { icon: "&#xE15A;" })
            */
            new RibbonButtonCommand(SpreadsheetCommandNames.DecrementCell, this._commandRouter, { icon: "&#xE166;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.IncrementCell, this._commandRouter, { icon: "&#xE15A;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.RefreshGrid, this._commandRouter, { icon: "&#xE863;", iconIsMaterial: true })

        ];

        group = item.addGroupByName("group1");
        group.items = [
            // <!-- For IE 11, content_cut/content_copy/content_paste -->
            new RibbonButtonCommand(EstimateCommandNames.LoadMockEstimate, this._commandRouter, { icon: "&#xE14E;", iconIsMaterial: true }),
            //new RibbonButtonCommand(SpreadsheetCommandNames.CutSelection, this._commandRouter, { icon: "&#xE14E;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.CopySelection, this._commandRouter, { icon: "&#xE14D;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.PasteSelection, this._commandRouter, { icon: "&#xE14F;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.ShowTakeoffCalculator, this._commandRouter, { icon: "&#xE905;", iconIsMaterial: true })
            //new RibbonButtonCommand(EstimateCommandNames.SendWholeEstimateToDatabase, this._commandRouter, { icon: "&#xE14D;", iconIsMaterial: true }),
            ];

        group = item.addGroupByName("group1.5");
        group.items = [
            // <!-- For IE 11, content_cut/content_copy/content_paste -->
            new RibbonButtonCommand(SpreadsheetCommandNames.AddNewItem, this._commandRouter, { icon: "&#xe03b;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.DeleteRow, this._commandRouter, { icon: "&#xe872;", iconIsMaterial: true }),
        ];

        group = item.addGroupByName("group2");
        group.items = [
            new RibbonButtonCommand("home_currency", this._commandRouter, { caption: "$" }),    // Format as currency
            new RibbonButtonCommand("home_percent", this._commandRouter, { caption: "%" }),     // as percent
            new RibbonButtonCommand("home_decimal_dec", this._commandRouter, { caption: ".0" }),
            new RibbonButtonCommand("home_decimal_inc", this._commandRouter, { caption: ".00" }),
            new RibbonButtonCommand("home_more_fmt", this._commandRouter, { caption: "123" })
        ];

        group = item.addGroupByName("group3");
        group.items = [
            new RibbonDropDownCommand("font_name", this._commandRouter, {
                // Browsers must have these or install. Any locale specific fonts?
                items: [
                    LocalizationManager.getElementText("MenuComponent_Arial"),
                    LocalizationManager.getElementText("MenuComponent_OpenSans"),
                    LocalizationManager.getElementText("MenuComponent_TimesNewRomans")
                ],
                selectedIndex: 1    // Open Sans
            }),
            new RibbonDropDownCommand("font_size", this._commandRouter, {
                items: [6, 7, 8, 9, 10, 11, 12, 16, 24, 36],
                selectedIndex: 4
            })
        ];

        group = item.addGroupByName("group4");
        group.items = [
            new RibbonDropDownCommand("horizontal_align", this._commandRouter, {
                //format_align_left/center/right
                items: ["&#xE236;", "&#xE234;", "&#xE237;"]
            })
        ];

        group = item.addGroupByName("group5");
        group.items = [
            new RibbonButtonCommand("font_italic", this._commandRouter, { icon: "&#xE23F;", iconIsMaterial: true, tooltip: LocalizationManager.getElementText("MenuComponent_Tooltip_Italic") }), //format_italic
            new RibbonButtonCommand("font_bold", this._commandRouter, { icon: "&#xE238;", iconIsMaterial: true }),   //format_bold
            new RibbonButtonCommand("font_strike", this._commandRouter, { icon: "&#xE257;", iconIsMaterial: true })  //strikethrough_s
        ];

        group = item.addGroupByName("group6");
        group.items = [
            new RibbonColorPickerCommand("color_text", this._commandRouter, { icon: "&#xE23C;", iconIsMaterial: true }),  //format_color_text
            new RibbonColorPickerCommand("color_fill", this._commandRouter, { icon: "&#xE23A;", iconIsMaterial: true }),   //format_color_fill
            new RibbonDropDownCommand("vertical_align", this._commandRouter, {
                //vertical_align_top/center/bottom
                items: ["&#xE25A;", "&#xE259;", "&#xE258;"],
                selectedIndex: 2
            })
        ];

        item = this.getMenuItem("menu_View");
        if (item)
            this.createViewGroup(item);
    }

    private getMenuItem(name: string): RibbonMenuCommand {
        return this._items.firstOrDefault(i => i.name === name);
    }

    addMenuByName(name: string, text: string) {
        this._items.push(new RibbonMenuCommand(name, this._commandRouter, { caption: text }));
    }

    addMenuByCommnand(command: RibbonMenuCommand) {
        this._items.push(command);
    }

    removeMenuItem(name: string) {
        const item = this._items.firstOrDefault(i => i.name === name);
        if (item) {
            if (item.selected)
                this.onMenuClicked(this._items[0].name);
            this._items.remove(item);
        }
    }

    test() {
        const name = "menu_View";
        let item = this.getMenuItem(name);
        if (item)
            this.removeMenuItem(name);
        else {
            item = new RibbonMenuCommand(name, this._commandRouter, { caption: LocalizationManager.getElementText("MenuComponent_View") });
            this.addMenuByCommnand(item);
            this.createViewGroup(item);
        }
    }

    // Create groups for View item
    private createViewGroup(item: RibbonMenuCommand) {
        const group = item.addGroupByName("group0", LocalizationManager.getElementText("MenuComponent_Columns"));
        // TODO: Get icons
        group.items =
            [
                new RibbonButtonCommand(SpreadsheetCommandNames.InsertColumnLeft,//"menu_View_InsertLeft",
                    this._commandRouter,
                    {
                        icon: "spreadsheetcolumns:insertleft",
                        caption: this._commandInfo.getButtonLabel(SpreadsheetCommandNames.InsertColumnLeft),
                        // It was bgUrl before
                        labelBelowCaption: true
                    }),
                new RibbonButtonCommand(SpreadsheetCommandNames.InsertColumnRight, //"menu_View_InsertRight"
                    this._commandRouter,
                    {
                        //icon: "spreadsheetcolumns:insertright",
                        icon: "&#xE166;", iconIsMaterial: true,
                        caption: this._commandInfo.getButtonLabel(SpreadsheetCommandNames.InsertColumnRight),
                        labelBelowCaption: true
                    }),
                new RibbonButtonCommand(SpreadsheetCommandNames.RemoveColumn, //"menu_View_InsertRemove"
                    this._commandRouter,
                    {
                        //icon: "spreadsheetcolumns:remove",
                        icon: "&#xE166;", iconIsMaterial: true,
                        caption: this._commandInfo.getButtonLabel(SpreadsheetCommandNames.RemoveColumn),
                        labelBelowCaption: true
                    }),
                new RibbonButtonCommand(SpreadsheetCommandNames.HideColumn, //"menu_View_InsertHide"
                    this._commandRouter,
                    {
                        //icon: "spreadsheetcolumns:hide",
                        icon: "&#xE166;", iconIsMaterial: true,
                        caption: this._commandInfo.getButtonLabel(SpreadsheetCommandNames.HideColumn),
                        labelBelowCaption: true
                    })
            ];
    }

    // Get translated view name by key from template
    getI18nName(pair: [string,string]) {
        const id = `ViewInfoNames_${pair[1]}`;
        const elem = document.getElementById(id) as HTMLElement;
        return elem ? elem.innerText : pair[0];
    }

    // NOTE: Caller must call this to set up the entries which gets TypeScript strings from a template
    static createEntries(info: CommandInfo) {
        info.entries = [
            {
                commandName: SpreadsheetCommandNames.InsertColumnRight,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_InsertColumnRight"),
                buttonLabel: LocalizationManager.getElementText("Generic_InsertRight"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.InsertColumnLeft,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_InsertColumnLeft"),
                buttonLabel: LocalizationManager.getElementText("Generic_InsertLeft"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.HideColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_HideColumn"),
                buttonLabel: LocalizationManager.getElementText("Generic_Hide"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideColumnRight,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideColumnRight"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_UnhideRight"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideColumnLeft,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideColumnLeft"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_UnhideLeft"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.UnhideSelectedColumns,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_UnhideSelectedColumns"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Unhide"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.RemoveColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_RemoveColumn"),
                buttonLabel: LocalizationManager.getElementText("Generic_Remove"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.DeleteRow,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_DeleteRow"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Delete"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.SetFrozenColumn,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_SetFrozenColumn"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Frozen"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.IncrementCell,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_IncrementCell"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_PpCell"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.DecrementCell,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_DecrementCell"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_MmCell"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.CopySelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_CopySelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Copy"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.PasteSelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_PasteSelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Paste"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.CutSelection,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_CutSelection"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Cut"),
                tooltip: ""
            },
            {
                commandName: SpreadsheetCommandNames.AddNewItem,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_AddNewItem"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Add"),
                tooltip: ""
            },
            //{ commandName: EstimateCommandNames.NewItem, menuLabel: "Create New Item", buttonLabel: "New Item", tooltip: "" },
            {
                commandName: EstimateCommandNames.LoadMockEstimate,
                menuLabel: LocalizationManager.getElementText("CommandInfo_MenuLabel_LoadMockEstimate"),
                buttonLabel: LocalizationManager.getElementText("CommandInfo_ButtonLabel_Mock"),
                tooltip: ""
            },
            //{ commandName: EstimateCommandNames.SendWholeEstimateToDatabase, menuLabel: "Upload Estimate To Database", buttonLabel: "Upload Db", tooltip: "" },
        ];
    }
}
