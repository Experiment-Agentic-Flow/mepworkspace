import { Component } from "@angular/core";
import { ActivatedRoute } from '@angular/router';

import { CommandInfo } from "../../common/ui-commands/services/CommandInfo"
import { CommandRouter } from "../../common/ui-commands/services/CommandRouter"
import { LocalizationManager } from "../../common/localization/LocalizationManager"
import { RibbonMenuCommand, RibbonButtonCommand, RibbonDropDownCommand, RibbonColorPickerCommand } from "../../common/ribbonbar/RibbonCommands"

import { EstimateDataVM } from "apps/twineui/src/app/viewModel/estimatedata";

// = Old TWINE's PageComponent
@Component({
  selector: "twine-estimate",
  templateUrl: "./estimate.component.html",
  styleUrls: [
    "./estimate.component.css"
  ]
})
export class EstimateComponent{
  estimate: EstimateDataVM;

  // The only menu item since TWINE just needs toolbar (for now)
  menuItem: RibbonMenuCommand;

  constructor(
    private route: ActivatedRoute,
    private readonly _commandRouter: CommandRouter,
    private readonly _commandInfo: CommandInfo){
  }

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
        this.estimate = new EstimateDataVM();
        const estimateId = params['estimateId'];
        this.estimate.id = estimateId;
        this.estimate.name = estimateId != EstimateDataVM.sampleId? `Estimate ${estimateId}` : "Sample Estimate";
    
        // TypeScript strings of MockData can be set here (or in SpreadsheetComponent's)
        if (!this._commandInfo.entries){
            EstimateComponent.createEntries(this._commandInfo);
        }
        this.createMenuItem();
    });
  }

  ngOnDestroy() {
      if (this.sub){
        this.sub.unsubscribe();
      }
  }

  private createMenuItem(){
    this.menuItem = new RibbonMenuCommand("menu_Home", this._commandRouter, {
        caption: LocalizationManager.getElementText("MenuComponent_Home"),
        selected: true
      });

      let group = this.menuItem.addGroupByName("group0");
      group.items = [
        new RibbonButtonCommand("spreadsheet.DecrementCell", this._commandRouter, { icon: "&#xE166;", iconIsMaterial: true }),
        new RibbonButtonCommand("spreadsheet.IncrementCell", this._commandRouter, { icon: "&#xE15A;", iconIsMaterial: true }),
        new RibbonButtonCommand("spreadsheet.RefreshGrid", this._commandRouter, { icon: "&#xE863;", iconIsMaterial: true })
      ];

      group = this.menuItem.addGroupByName("group1");
        group.items = [
            // <!-- For IE 11, content_cut/content_copy/content_paste -->
            new RibbonButtonCommand(EstimateCommandNames.LoadMockEstimate, this._commandRouter, { icon: "&#xE14E;", iconIsMaterial: true }),
            //new RibbonButtonCommand(SpreadsheetCommandNames.CutSelection, this._commandRouter, { icon: "&#xE14E;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.CopySelection, this._commandRouter, { icon: "&#xE14D;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.PasteSelection, this._commandRouter, { icon: "&#xE14F;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.ShowTakeoffCalculator, this._commandRouter, { icon: "&#xE905;", iconIsMaterial: true })
            //new RibbonButtonCommand(EstimateCommandNames.SendWholeEstimateToDatabase, this._commandRouter, { icon: "&#xE14D;", iconIsMaterial: true }),
            ];

        group = this.menuItem.addGroupByName("group1.5");
        group.items = [
            // <!-- For IE 11, content_cut/content_copy/content_paste -->
            new RibbonButtonCommand(SpreadsheetCommandNames.AddNewItem, this._commandRouter, { icon: "&#xe03b;", iconIsMaterial: true }),
            new RibbonButtonCommand(SpreadsheetCommandNames.DeleteRow, this._commandRouter, { icon: "&#xe872;", iconIsMaterial: true }),
        ];

        group = this.menuItem.addGroupByName("group2");
        group.items = [
            new RibbonButtonCommand("home_currency", this._commandRouter, { caption: "$" }),    // Format as currency
            new RibbonButtonCommand("home_percent", this._commandRouter, { caption: "%" }),     // as percent
            new RibbonButtonCommand("home_decimal_dec", this._commandRouter, { caption: ".0" }),
            new RibbonButtonCommand("home_decimal_inc", this._commandRouter, { caption: ".00" }),
            new RibbonButtonCommand("home_more_fmt", this._commandRouter, { caption: "123" })
        ];

        group = this.menuItem.addGroupByName("group3");
        group.items = [
            new RibbonDropDownCommand("font_name", this._commandRouter, {
                // Browsers must have these or install. Any locale specific fonts?
                items: [
                    LocalizationManager.getElementText("MenuComponent_Arial"),
                    LocalizationManager.getElementText("MenuComponent_OpenSans"),
                    LocalizationManager.getElementText("MenuComponent_TimesNewRomans")
                ],
                selectedIndex: 1,    // Open Sans
                tooltip: "Font",
                width: "70px"
            }),
            new RibbonDropDownCommand("font_size", this._commandRouter, {
                items: [6, 7, 8, 9, 10, 11, 12, 16, 24, 36],
                selectedIndex: 4,    // 10
                tooltip: "Font Size"
            })
        ];

        group = this.menuItem.addGroupByName("group4");
        group.items = [
            new RibbonDropDownCommand("horizontal_align", this._commandRouter, {
                //format_align_left/center/right
                items: ["&#xE236;", "&#xE234;", "&#xE237;"],
                selectedIndex: 0,
                tooltip: "Horizontal align",
                useHorizontalIcons: true
            })
        ];

        group = this.menuItem.addGroupByName("group5");
        group.items = [
            new RibbonButtonCommand("font_italic", this._commandRouter, { icon: "&#xE23F;", iconIsMaterial: true, tooltip: LocalizationManager.getElementText("MenuComponent_Tooltip_Italic") }), //format_italic
            new RibbonButtonCommand("font_bold", this._commandRouter, { icon: "&#xE238;", iconIsMaterial: true }),   //format_bold
            new RibbonButtonCommand("font_strike", this._commandRouter, { icon: "&#xE257;", iconIsMaterial: true })  //strikethrough_s
        ];

        group = this.menuItem.addGroupByName("group6");
        group.items = [
            new RibbonColorPickerCommand("color_text", this._commandRouter, { icon: "&#xE23C;", iconIsMaterial: true }),  //format_color_text
            new RibbonColorPickerCommand("color_fill", this._commandRouter, { icon: "&#xE23A;", iconIsMaterial: true }),   //format_color_fill
            new RibbonDropDownCommand("vertical_align", this._commandRouter, {
                //vertical_align_top/center/bottom
                items: ["&#xE25A;", "&#xE259;", "&#xE258;"],
                selectedIndex: 2,
                tooltip: "Vertical align",
                useHorizontalIcons: true
            })
        ];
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

  private sub: any;
}

// TODO: Move these out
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

export class EstimateCommandNames {

    // Moved this to Spreadsheet since this is (for now) context sensitive based on the spreadsheet record type
    //static get NewItem(): string { return "estimate.NewItem"; }

    static get LoadMockEstimate(): string { return "estimate.LoadMockEstimate"; }
}