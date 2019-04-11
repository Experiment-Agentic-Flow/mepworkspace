import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { TextInputLogic, TextInputLogicMode } from "../../../common/components/TextInputLogic";
import { AutoCompleteComponent } from "../../../common/components/AutoCompleteComponent";
import { ComboBoxComponent } from "../../../common/components/ComboBoxComponent";
import { TextInputComponent } from "../../../common/components/TextInputComponent";
import { EstimateItem } from "../../estimating/spreadsheet/data/EstimateItem";
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem";
import { WbsType, WbsTypeFlags } from "../../estimating/spreadsheet/data/WbsType";

//import { RoleDto } from "common/dto/Role";
import { RoleServiceClient } from "../../../common/serviceClients/RoleServiceClient";
import { HttpErrorResponse } from "@angular/common/http";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
import { NameSearchType, SearchProvider, SuggestionSelection } from "../../../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo } from "../../../common/components/DataEntryLogic";
import { DataEntryMode } from "../../estimating/spreadsheet/data/FieldInfo";

@Component({
    selector: "item-form-wbs-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./ItemFormWbsRowComponent.html",
    styleUrls: [
        "./ItemFormWbsRowComponent.css"
    ]
})
export class ItemFormWbsRowComponent implements OnInit {
    @Input() estimateItem: EstimateItem;
    @Input() wbsItem: WbsItem; // this is either a non-hierachicay wbsItem (e.g. Job Cost Phase) or the lowest level of a hierachical one (e.g. CSI Minor Section)

    public dataEntryLogics: DataEntryLogic[] = [];
    public wbsItemSet: WbsItem[]; // if we have a hierarchy of wbsItems, this contains all of them
    public label: string;

    // Commented client out before test can mock it
    // Client really needed?
    constructor(
        /*private readonly _serviceClient: RoleServiceClient*/) {
        this.wbsItemSet = [];
        this.label = "";
    }

    ngOnInit() {
        let wbsItem: WbsItem | undefined = this.wbsItem;
        let logics: DataEntryLogic[] = [];

        // create the callback function for handling changes
       let valueChanged = (id: string, fieldName: string, value: any) => {
            if (typeof value == "number") {
                let wbsTypeName = id;
                let wbsItemId = value;
                let wbsItem = this.wbsItemSet.firstOrDefault(w => w.wbsType != undefined && w.wbsType.name == wbsTypeName);
                if (wbsItem && this.estimateItem) {
                    this.estimateItem.assignWbsItem(wbsItem);
                }
            }
        }

        // walk the ancestor tree of the wbsItem (if it is no hier, no ancestors, so only in loop once)
        let wbsType = wbsItem.wbsType;
        while (wbsType && wbsItem) {
            let displayName: string = wbsType.name || "";
            let fieldName = "id";
            let entry = new DataEntryInfo(DataEntryMode.ComboBox, fieldName, DataType.Number, displayName, 300, "left", "", false);

            let logic = new DataEntryLogic(wbsType.name, wbsItem.id, entry, valueChanged);
            logic.comboBoxSelectedId = wbsItem.id;
            logic.comboBoxSource = wbsType.wbsItems.getAll();
            //logic.comboBoxOptionFieldName = wbsType.wbsItemsHaveCodes ? "code|name" : "name";
            logics.push(logic);
            this.wbsItemSet.push(wbsItem);
            wbsItem = wbsItem.parentWbsItem;
            wbsType = wbsType.parentWbsType;

            if (wbsType && (wbsType.wbsTypeFlags & WbsTypeFlags.IsHierarchyHeadPlaceholder))
                break;
            }

        // we normally present with parents to left of children, so reverse array
        logics.reverse();

        this.dataEntryLogics = logics;
    }

 }


