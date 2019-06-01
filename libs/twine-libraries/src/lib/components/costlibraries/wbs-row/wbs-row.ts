import { Component, Input, ViewChild, EventEmitter, Output } from "@angular/core"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { ItemService } from "@hcworkspace/persist";
import { Subject } from "rxjs";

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
    @Output() collapseLists = new EventEmitter<any>();
    @Input() collapseChildWbsLists: Subject<any>;

    constructor (private itemService: ItemService) {
    }

    get id() {
        return "wbsType" + this.wbsType.id;
    }

    ngOnInit() {
        this.collapseChildWbsLists.subscribe(event => {
            //collapse dropdowns
            for (let ix = 0; ix < this.droplists.length; ix++) {
                this.droplists[ix] = null;
            }
        });
    }

    //a list of all the system wbs items of the type that has focus
    private list: WbsVM[];

    //the lists that are bound to the droplists
    droplists: string[][] = [];

    //when the wbs cell gets focus
    initWbs(wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        let droplist = document.getElementById("droplist" + wbsTypeId);

        this.collapseLists.emit(1);

        //get the index of this wbstype
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );

        //start with nothing
        this.list = null;

        if (ix > 0) {
            //get child wbs items for this type
            let parentWbs = this.wbses[ix - 1];
            let parentId = parentWbs.id;
            if (parentId)
                this.list = this.library.systemWbses.filter( w => w.wbsType.id == wbsTypeId && w.parent.id == parentId );
        }
        
        if (!this.list) {
            //get all wbs items for this type
            this.list = this.library.systemWbses.filter( w => w.wbsType.id == wbsTypeId );
        }

        //sort the wbs by code, then by name
        this.list.sort( function (wbs1: WbsVM, wbs2: WbsVM) {
            if (wbs1.code > wbs2.code)
                return 1;
            if (wbs1.code < wbs2.code)
                return -1;
            if (wbs1.name > wbs2.name)
                return 1;
            if (wbs1.name < wbs2.name)
                return -1;
            return 0;
        })

        //display the list
        this.droplists[ix] = [];
        this.list.forEach( w => {
            this.droplists[ix].push(w.code + " " + w.name);
        });
    }

    //when click a selection in the dropdown
    changeWbs(wbsTypeId: string, codeandname: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        let droplist = document.getElementById("droplist" + wbsTypeId);
        //let wbs = this.wbses.find( w => w.wbsType.id == wbsTypeId);

        //collapse the droplist
        for (let ix = 0; ix < this.droplists.length; ix++) {
            this.droplists[ix] = null;
        }

        //TODO: save change to db
        //handle blank to mean unassign

        //TODO: populate the rest of the hierarchy

        //update the ui
        let wbsType = this.library.systemWbsTypes.find( w => w.id == wbsTypeId );
        let wbsTypeCode = wbsType.code;
        let wbs = this.library.systemWbses.find( w => w.code + " " + w.name == codeandname );
        this.item.wbses[wbsTypeCode] = wbs;
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );
        this.wbses[ix] = wbs;
        elm.innerText = codeandname;
    }

    //when the user changes the contents of a wbs cell by typing or pasting
    filterWbs(wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        let droplist = document.getElementById("droplist" + wbsTypeId);
        if (elm)
        {
            let text = elm.innerText.toLocaleLowerCase();

            //display the matches
            let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );
            this.droplists[ix] = [];
            this.list.forEach( w => {
                if (w.code.startsWith(text) || (w.code + " " + w.name).startsWith(text) || w.name.toLocaleLowerCase().indexOf(text) >= 0) {
                    this.droplists[ix].push(w.code + " " + w.name);
                }
            });
        }
    }

    expandOrCollapse(wbsTypeId: string) {
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );

        if (this.droplists[ix] && this.droplists[ix].length)
            this.droplists[ix] = null;
        else
            this.initWbs(wbsTypeId);
    }

    private _wbses: WbsVM[];
    private _wbstypes: WbsTypeVM[];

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
            this._wbstypes = [];
            let wbsType = this.wbsType;  //start with the one we were given, which is the top level of the hierarchy, such as "CSI"
            while (wbsType) {
                this._wbstypes.push(wbsType);
                wbsType = this.findWbsChild(wbsType);
            }

            //get item wbses
            this._wbses = [];
            let bottomType = this._wbstypes.last(); // the bottom level of the hierarchy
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
                    if (this._wbstypes.length > 1 && itemWbsType && ! itemWbsType.parent) //don't output the top type of hierarchical wbstypes e.g. "CSI"
                        break;
                }
            }

            this._wbses = this._wbses.reverse();
            //this._wbstypes = this._wbstypes.reverse();
            //for hierarchical wbs, remove the top level e.g. "CSI"
            if (this._wbstypes.length > 1) {
                this._wbstypes.splice(0, 1);
            }
        }

        return this._wbses;
    }

    get wbses() : WbsVM[] {
        return this.getWbses();
    }
}
