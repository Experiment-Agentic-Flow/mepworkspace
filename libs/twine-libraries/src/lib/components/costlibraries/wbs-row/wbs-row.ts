import { Component, Input, ViewChild } from "@angular/core"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { ItemService } from "@hcworkspace/persist";

@Component({
    selector: "wbs-row",
    templateUrl: "./wbs-row.html",
    styleUrls: [
        "./wbs-row.css"
    ]
})
export class WbsRowComponent {

    @Input() library: LibraryDataVM;
    @Input() wbsType: WbsTypeVM;
    @Input() item: ItemVM;

    constructor (private itemService: ItemService) {
        
    }

    get id() {
        return "wbsType" + this.wbsType.id;
    }

    private _wbses: WbsVM[];

    private findWbsChild(wbsType: WbsTypeVM) : WbsTypeVM {
        return this.library.systemWbsTypes.find( w => w.parent && w.parent.code == wbsType.code);
    }

    /*
    //get the number of flat wbses before this one since the last hierarchical one
    private getFlatCount() : number {
        let count = 0;
        let ixthis = this.library.wbsTypes.indexOf(this.wbsType);

        for (let ix = 0; ix < ixthis; ix++) {
            let wt = this.library.wbsTypes[ix];
            if (this.findWbsChild(wt)) {
                count = 0;
            }
            else {
                ++count;
            }
        }

        console.log("flat count = " + count);

        return count;
    }

    get flatCount(): number {
        return this.getFlatCount();
    }
    */

    private getWbses() : WbsVM[] {
        if (! this._wbses) {
            //get wbstype hierarchy
            let wbsTypes: WbsTypeVM[] = [];
            let wbsType = this.wbsType;  //start with the one we were given, which is the top level of the hierarchy, such as "CSI"
            while (wbsType) {
                wbsTypes.push(wbsType);
                wbsType = this.findWbsChild(wbsType);
            }

            //get item wbses
            this._wbses = [];
            let bottomType = wbsTypes.last(); // the bottom level of the hierarchy
            if (Object.keys(this.item.wbses).find( c => c == bottomType.code)) {
                let itemWbs = this.item.wbses[bottomType.code];  // items are only attached to the bottom level of a hierarchy
                while (itemWbs) {
                    this._wbses.push(itemWbs);
                    itemWbs = itemWbs.parent;
                }
            }
            else {
                //create placeholders for unassigned wbs
                let itemWbsType = bottomType;
                while (itemWbsType) {
                    let placeholder = new WbsVM();
                    placeholder.wbsType = itemWbsType;
                    placeholder.code = "";
                    placeholder.name = ""; //itemWbsType.name;
                    this._wbses.push(placeholder);
                    itemWbsType = itemWbsType.parent;
                    if (wbsTypes.length > 1 && itemWbsType && ! itemWbsType.parent) //don't output the top type of hierarchical wbstypes e.g. "CSI"
                        break;
                }
            }

            this._wbses = this._wbses.reverse();
        }

        return this._wbses;
    }

    get wbses() : WbsVM[] {
        return this.getWbses();
    }
}
