import { ChangeDetectorRef, Component, EventEmitter, Output } from "@angular/core";
import { HttpClient } from "@angular/common/http";

import { IContextPanelChild } from "./ContextPanelComponent"
import { MessageService } from "../../../../common/messaging/MessageService"
import { AddItemsPanelMessages, PageMessages } from "../Messages"

import { ObservableArray } from "wijmo/wijmo";

import { Estimate } from "../data/Estimate";
import { EstimateLoader } from "../services/EstimateLoader";
import { LocalizationManager } from "../../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"

@Component({
    selector: "twine-additems",
    templateUrl: "./AddItemsComponent.html",
    styleUrls: [
        "./AddItemsComponent.css"
    ]
})

export class AddItemsComponent implements IContextPanelChild {

    @Output() makeActive = new EventEmitter<IContextPanelChild>();

    // this list is bound to a angular '*ngFor'
    private _itemsList: ObservableArray;
    private _costLibrariesList: ObservableArray;
    private _selectedItemId: string;
    private _selectedLibraryId: string;

    //mock data
    private _mockitems = [
        { id: "item0", code: "0010", description: "Spelunking", unit: "EA" },
        { id: "item1", code: "0020", description: "Hot Air Baloon", unit: "EA" }
    ];
    private _faclitems = [
        { id: "item0", code: "0300", description: "Structural concrete, in place, beam, 5 kip per L.F., 10' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item1", code: "0350", description: "Structural concrete, in place, beam, 5 kip per L.F., 25' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item2", code: "0500", description: "Structural concrete, in place, chimney foundation, industrial, minimum, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item3", code: "0510", description: "Structural concrete, in place, chimney foundation, industrial, maximum, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item4", code: "0700", description: "Structural concrete, in place, column, square, min reinforcing, 12\" x 12\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item5", code: "0720", description: "Structural concrete, in place, column, square, max reinforcing, 12\" x 12\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item6", code: "0740", description: "Structural concrete, in place, column, square, avg reinforcing, 12\" x 12\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item7", code: "0800", description: "Structural concrete, in place, column, square, min reinforcing, 16\" x 16\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item8", code: "0820", description: "Structural concrete, in place, column, square, avg reinforcing, 16\" x 16\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item9", code: "0840", description: "Structural concrete, in place, column, square, max reinforcing, 16\" x 16\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item10", code: "0900", description: "Structural concrete, in place, column, square, min reinforcing, 24\" x 24\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item11", code: "0920", description: "Structural concrete, in place, column, square, avg reinforcing, 24\" x 24\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item12", code: "0940", description: "Structural concrete, in place, column, square, max reinforcing, 24\" x 24\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item13", code: "1000", description: "Structural concrete, in place, column, square, min reinforcing, 36\" x 36\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item14", code: "1020", description: "Structural concrete, in place, column, square, avg reinforcing, 36\" x 36\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item15", code: "1040", description: "Structural concrete, in place, column, square, max reinforcing, 36\" x 36\", includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item16", code: "1200", description: "Structural concrete, in place, column, round, min reinforcing, 16\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item17", code: "1220", description: "Structural concrete, in place, column, round, avg reinforcing, 16\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item18", code: "1240", description: "Structural concrete, in place, column, round, max reinforcing, 16\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item19", code: "1300", description: "Structural concrete, in place, column, round, min reinforcing, 20\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item20", code: "1320", description: "Structural concrete, in place, column, round, avg reinforcing, 20\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item21", code: "1340", description: "Structural concrete, in place, column, round, max reinforcing, 20\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item22", code: "1400", description: "Structural concrete, in place, column, round, min reinforcing, 24\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item23", code: "1420", description: "Structural concrete, in place, column, round, avg reinforcing, 24\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item24", code: "1440", description: "Structural concrete, in place, column, round, max reinforcing, 24\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item25", code: "1500", description: "Structural concrete, in place, column, round, min reinforcing, 36\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item26", code: "1520", description: "Structural concrete, in place, column, round, avg reinforcing, 36\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item27", code: "1540", description: "Structural concrete, in place, column, round, max reinforcing, 36\" diameter, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item28", code: "1900", description: "Structural concrete, in place, elevated slab, flat slab with drop panels, 125 psf superimposed load, 20' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item29", code: "1950", description: "Structural concrete, in place, elevated slab, flat slab with drop panels, 125 psf superimposed load, 30' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item30", code: "2100", description: "Structural concrete, in place, elevated slab, flat plate, 125 psf superimposed load, 15' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item31", code: "2150", description: "Structural concrete, in place, elevated slab, flat plate, 125 psf superimposed load, 25' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item32", code: "2300", description: "Structural concrete, in place, elevated slab, waffle slab, 125 psf superimposed load, 20' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item33", code: "2350", description: "Structural concrete, in place, elevated slab, waffle slab, 125 psf superimposed load, 30' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item34", code: "2500", description: "Structural concrete, in place, elevated slab, one way joists, 125 psf superimposed load, 15' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item35", code: "2550", description: "Structural concrete, in place, elevated slab, one way joists, 125 psf superimposed load, 25' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item36", code: "2700", description: "Structural concrete, in place, elevated slab, one way beam and slab, 125 psf superimposed load, 15' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item37", code: "2750", description: "Structural concrete, in place, elevated slab, one way beam and slab, 125 psf superimposed load, 25' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item38", code: "2900", description: "Structural concrete, in place, elevated slab, one way beam and slab, 125 psf superimposed load, 15' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item39", code: "2950", description: "Structural concrete, in place, elevated slab, one way beam and slab, 125 psf superimposed load, 25' span, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item40", code: "3150", description: "Structural concrete, in place, elevated slab, 4\" slab, includes finishing", unit: "SF" },
        { id: "item41", code: "3200", description: "Structural concrete, in place, elevated slab, floor fill, 6\" slab, includes finishing", unit: "SF" },
        { id: "item42", code: "3250", description: "Structural concrete, in place, elevated slab, floor fill, 2-1/2\" thick, includes finishing", unit: "SF" },
        { id: "item43", code: "3300", description: "Structural concrete, in place, elevated slab, lightweight, floor fill, 110 lb./C.F., 2-1/2\" thick, includes finishing", unit: "SF" },
        { id: "item44", code: "3400", description: "Structural concrete, in place, elevated slab, fill, cellular concrete, under 5000 S.F., 1-5/8\", includes finishing", unit: "SF" },
        { id: "item45", code: "3450", description: "Structural concrete, in place, elevated slab, fill, cellular concrete, over 10000 S.F., 1-5/8\", includes finishing", unit: "SF" },
        { id: "item46", code: "3500", description: "Structural concrete, in place, elevated slab, 3 to 6 stories, includes finishing, add per floor", unit: "SF" },
        { id: "item47", code: "3520", description: "Structural concrete, in place, elevated slab, 7 to 20 stories, includes finishing, add per floor", unit: "SF" },
        { id: "item48", code: "3540", description: "Structural concrete, in place, equipment pad, 3' x 3' x 6\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item49", code: "3550", description: "Structural concrete, in place, equipment pad, 4' x 4' x 6\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item50", code: "3560", description: "Structural concrete, in place, equipment pad, 5' x 5' x 8\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item51", code: "3570", description: "Structural concrete, in place, equipment pad, 6' x 6' x 8\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item52", code: "3580", description: "Structural concrete, in place, equipment pad, 8' x 8' x 10\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item53", code: "3590", description: "Structural concrete, in place, equipment pad, 10' x 10' x 12\", includes forms, reinforcing steel, concrete, and finishing", unit: "EA" },
        { id: "item54", code: "3800", description: "Structural concrete, in place, spread footing, under 1 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item55", code: "3808", description: "Structural concrete, in place, spread footing, under 1 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item56", code: "3850", description: "Structural concrete, in place, spread footing, over 5 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item57", code: "3900", description: "Structural concrete, in place, continuous strip footing, 18\" wide x 9\" deep, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item58", code: "3920", description: "Structural concrete, in place, continuous strip footing, 18\" wide x 9\" deep, reinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item59", code: "3925", description: "Structural concrete, in place, continuous strip footing, 20\" x 10\", unreinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item60", code: "3930", description: "Structural concrete, in place, continuous strip footing, 20\" x 10\", reinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item61", code: "3935", description: "Structural concrete, in place, continuous strip footing, 24\" x 12\", unreinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item62", code: "3940", description: "Structural concrete, in place, continuous strip footing, 24\" x 12\", reinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item63", code: "3945", description: "Structural concrete, in place, continuous strip footing, 36\" x 12\", unreinforced, includes forms(4 uses), and finishing", unit: "CY" },
        { id: "item64", code: "3950", description: "Structural concrete, in place, continuous strip footing, 36\" wide x 12\" deep, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item65", code: "4000", description: "Structural concrete, in place, foundation mat, under 10 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item66", code: "4050", description: "Structural concrete, in place, foundation mat, over 20 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item67", code: "4200", description: "Structural concrete, in place, grade wall, 8\" thick x 8' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item68", code: "4250", description: "Structural concrete, in place, grade wall, 8\" thick x 14' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item69", code: "4260", description: "Structural concrete, in place, grade wall, 12\" thick x 8' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item70", code: "4270", description: "Structural concrete, in place, grade wall, 12\" thick x 14' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item71", code: "4300", description: "Structural concrete, in place, grade wall, 15\" thick x 8' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item72", code: "4350", description: "Structural concrete, in place, grade wall, 15\" thick x 12' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item73", code: "4500", description: "Structural concrete, in place, grade wall, 15\" thick x 18' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item74", code: "4520", description: "Structural concrete, in place, handicap access ramp, railing both sides, 3' wide, includes forms(4 uses), reinforcing steel, and finishing", unit: "LF" },
        { id: "item75", code: "4525", description: "Structural concrete, in place, handicap access ramp, railing both sides, 5' wide, includes forms(4 uses), reinforcing steel, and finishing", unit: "LF" },
        { id: "item76", code: "4530", description: "Structural concrete, in place, handicap access ramp, railing both sides, w/ 6\" curb, 3' wide, includes forms(4 uses), reinforcing steel, and finishing", unit: "LF" },
        { id: "item77", code: "4535", description: "Structural concrete, in place, handicap access ramp, railing both sides, 5' wide, includes forms(4 uses), reinforcing steel, and finishing", unit: "LF" },
        { id: "item78", code: "4650", description: "Structural concrete, in place, slab on grade, 4\" thick, includes forms(4 uses) and reinforcing steel", unit: "CY" },
        { id: "item79", code: "4658", description: "Structural concrete, in place, slab on grade, 4\" thick, includes forms(4 uses) and reinforcing steel", unit: "CY" },
        { id: "item80", code: "4700", description: "Structural concrete, in place, slab on grade, 6\" thick, includes forms(4 uses) and reinforcing steel", unit: "CY" },
        { id: "item81", code: "4760", description: "Structural concrete, in place, slab on grade, over 10000 S.F., 4\" thick, includes finishing only", unit: "SF" },
        { id: "item82", code: "4820", description: "Structural concrete, in place, slab on grade, over 10000 S.F., 6\" thick, includes finishing only", unit: "SF" },
        { id: "item83", code: "4840", description: "Structural concrete, in place, slab on grade, over 10000 S.F., 8\" thick, includes finishing only", unit: "SF" },
        { id: "item84", code: "4900", description: "Structural concrete, in place, slab on grade, over 10000 S.F., 12\" thick, includes finishing only", unit: "SF" },
        { id: "item85", code: "4950", description: "Structural concrete, in place, slab on grade, over 10000 S.F., 15\" thick, includes finishing only", unit: "SF" },
        { id: "item86", code: "5001", description: "Structural concrete, in place, slab on grade, 4\" thick, includes textured finish only", unit: "SF" },
        { id: "item87", code: "5010", description: "Structural concrete, in place, slab on grade, 6\" thick, includes textured finish only", unit: "SF" },
        { id: "item88", code: "5020", description: "Structural concrete, in place, slab on grade, 8\" thick, includes textured finish only", unit: "SF" },
        { id: "item89", code: "5210", description: "Structural concrete, in place, lift slab above the foundation, minumum, includes forms(4 uses), reinforcing steel, columns and finishing", unit: "SF" },
        { id: "item90", code: "5250", description: "Structural concrete, in place, lift slab above the foundation, average, includes forms(4 uses), reinforcing steel, columns and finishing", unit: "SF" },
        { id: "item91", code: "5300", description: "Structural concrete, in place, lift slab above the foundation, maximum, includes forms(4 uses), reinforcing steel, columns and finishing", unit: "SF" },
        { id: "item92", code: "5550", description: "Structural concrete, in place, lightweight ready mix, roof deck, 1:4 mix, includes screed finish only", unit: "CY" },
        { id: "item93", code: "5600", description: "Structural concrete, in place, lightweight ready mix, radiant heat ground slab, 1:6 mix, includes screed finish only", unit: "CY" },
        { id: "item94", code: "5650", description: "Structural concrete, in place, lightweight ready mix with sand aggregate, roof deck, 1:3:2 mix, includes screed finish only", unit: "CY" },
        { id: "item95", code: "5700", description: "Structural concrete, in place, lightweight ready mix, slab on grade, includes screed finish only", unit: "CY" },
        { id: "item96", code: "5900", description: "Structural concrete, in place, pile cap, square or rectangular, under 5 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item97", code: "5950", description: "Structural concrete, in place, pile cap, square or rectangular, over 10 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item98", code: "6000", description: "Structural concrete, in place, pile cap, triangular or hexagonal, under 5 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item99", code: "6050", description: "Structural concrete, in place, pile cap, triangular or hexagonal, over 10 C.Y., includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item100", code: "6200", description: "Structural concrete, in place, gravity retaining wall, 4' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item101", code: "6250", description: "Structural concrete, in place, gravity retaining wall, 10\" high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item102", code: "6300", description: "Structural concrete, in place, retaining wall, level backfill, 8' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item103", code: "6350", description: "Structural concrete, in place, retaining wall, level backfill, 16' high, includes forms(4 uses), reinforcing steel, and finishing", unit: "CY" },
        { id: "item104", code: "6800", description: "Structural concrete, in place, stairs, free standing, 3'-6\" wide, includes forms(4 uses), reinforcing steel, and finishing, excludes safety treads", unit: "LF" },
        { id: "item105", code: "6850", description: "Structural concrete, in place, stairs, cast on ground, 3'-6\" wide, includes forms(4 uses), reinforcing steel, and finishing, excludes safety treads", unit: "LF" },
        { id: "item106", code: "7000", description: "Structural concrete, in place, stair landing, free standing, includes forms(4 uses), reinforcing steel, and finishing", unit: "SF" },
        { id: "item107", code: "7050", description: "Structural concrete, in place, stair landing, cast on ground, includes forms(4 uses), reinforcing steel, and finishing", unit: "SF" },
        { id: "item108", code: "9000", description: "Structural concrete, in place, minimum labor/equipment charge, includes forms(4 uses), reinforcing steel, and finishing", unit: "job" },
    ];

    constructor(
        private _messageService: MessageService,
        private _changeDetector: ChangeDetectorRef,
        private _http: HttpClient,
        private _estimateLoader: EstimateLoader) {

        this._selectedItemId = "";

        //mock
        let costLibraries = [
            { id: "lib0", name: "select a cost library..." },
            { id: "lib1", name: "Mock Cost Library" },
            { id: "lib2", name: "2018 RS Means Facililties Construction" }
        ];

        this._costLibrariesList = new ObservableArray(costLibraries);

        var url = "api/estimating/estimates/costlibraries";
        this._http.get<any>(url).subscribe(
            data => {
                var ix;
                var nx = data.length;
                for (ix = 0; ix < nx; ix++) {
                    var lib = data[ix];
                    var olib = { id: "lib" + (100 + lib.id), name: lib.name };
                    this._costLibrariesList.push(olib);
                }
            },
            error => {
                console.log(error);
                alert(error.message);
            });

        this._messageService.addHandler(
            AddItemsPanelMessages.show,
            message => {
                this.makeActive.emit(this);
            });
    }

    get name(): string {
        return "additems";
    }

    get title(): string {
        return LocalizationManager.getElementText("AddItemsComponent_Title");
    }

    get headerClass(): string {
        return "ail-contextpanel-header";
    }

    get itemsList(): ObservableArray {
        return this._itemsList;
    }

    get costLibrariesList(): ObservableArray {
        return this._costLibrariesList;
    }

    get selectedItemCode(): string {
        return this._selectedItemId;
    }

    set selectedItemCode(value: string) {
        this._selectedItemId = value;
    }

    //load a cost library from the db
    getCostLibrary(estimateId: number) {

        var url = "api/estimating/estimates/" + estimateId + "/spreadsheet";

        this._http.get<any>(url).subscribe(
            data => {
                var json = data;
                var estimate = this._estimateLoader.jsonToEstimate(json, estimateId);
                this.buildItemList(estimate);
            },
            error => {
                console.log(error);
                alert(error.message);
            });
    }

    //sort comparison for displayed est items by minor section and item code for make benefit glorious nation of kazakstan
    compareItemDisplayCode(item1, item2): number {

        if (item1.isAssembly && !item2.isAssembly)
            return 1;
        else if (!item1.isAssembly && item2.isAssembly)
            return -1;

        var n1 = parseFloat(item1.section);
        var n2 = parseFloat(item2.section);

        //put numbers before strings
        if (n1 == null && n2 != null)
            return 1;
        if (n1 != null && n2 == null)
            return -1;

        //compare numbers
        if (n1 != null && n2 != null) {
            if (n1 > n2)
                return 1;
            if (n1 < n2)
                return -1;
        }

        //compare strings
        if (item1.section > item2.section)
            return 1;
        else if (item1.section < item2.section)
            return -1;

        if (item1.itemcode > item2.itemcode)
            return 1;
        else if (item1.itemcode < item2.itemcode)
            return -1;

        return 0;
    }

    buildItemList(estimate: Estimate) {
        var estitems = estimate.estimateItems.getAll();

        var items = new Array;
        var ix;
        var nx = estitems.length;
        for (ix = 0; ix < nx; ix++) {
            var estitem = estitems[ix];
            var minor = estitem.wbsItems["Minor"] ? estitem.wbsItems["Minor"].code : "";
            var group = estitem.wbsItems["AssemblyGroup"] ? estitem.wbsItems["AssemblyGroup"].code : "";
            var assembly = !minor;
            var section = minor ? minor : group;
            section = section.trim();
            var item = { id: "item0", itemId: estitem.id, section: section, itemcode:estitem.itemCode, code: section + ":" + estitem.itemCode, description: estitem.description, unit: estitem.takeoffUnit, isAssembly: assembly };
            items.push(item);
        }
        items.sort(this.compareItemDisplayCode);

        //set the indexes after sorting
        for (ix = 0; ix < nx; ix++) {
            item = items[ix];

            // This is the html element id.
            // When the user clicks on an item, we use this to get the index of the item in _itemList
            item.id = "item" + ix;
        }

        var oalist = new ObservableArray(items);
        this._itemsList = oalist;
    }

    onClickItem(id: string) {
        this._selectedItemId = id;
        let index = parseInt(id.substr(4), 10);
        let item = this._itemsList[index];
        let estimateId = this._estimateLoader.lastLoadedEstimateId;

        if (!item.itemId) {
            alert("Can't add a mock item: " + item.description);
        } else {
            var url = "api/estimating/estimates/" + estimateId + "/additem/" + item.itemId;

            this._http.get<any>(url).subscribe(
                data => {

                },
                error => {
                    console.log(error);
                    alert(error.message);
                });
        }
    }

    onClickLibrary(id: string) {
        if (id == "") {
            let list = <HTMLSelectElement>document.getElementById("libraryList");
            if (list) {
                let option = list.options[list.selectedIndex];
                id = option.id;
            }
        }

        this._selectedLibraryId = id;

        // todo: remove the lib1 and lib2 cases when remove the mock cost libraries
        if (id == "lib0")
            this._itemsList = new ObservableArray();
        else if (id == "lib1")
            this._itemsList = new ObservableArray(this._mockitems);
        else if (id == "lib2")
            this._itemsList = new ObservableArray(this._faclitems);
        else {
            var iid = parseInt(id.substr(3), 10);
            iid -= 100;
            this.getCostLibrary(iid);
        }
    }

    activate(): void {
    }

    deactivate(): void {
    }
}
