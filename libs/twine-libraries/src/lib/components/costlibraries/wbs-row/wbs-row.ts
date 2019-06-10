import { Component, Input, ViewChild, EventEmitter, Output } from "@angular/core"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemService } from "@hcworkspace/persist";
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

    // CostLibraryItemService???
    constructor (/*private itemService: ItemService*/) {
    }

    get id() {
        return "wbsType" + this.wbsType.id;
    }

    ngOnInit() {
        if (this.collapseChildWbsLists)
        this.collapseChildWbsLists.subscribe(event => {
            //collapse dropdowns
            for (let ix = 0; ix < this.droplists.length; ix++) {
                this.droplists[ix] = null;
            }
        });
    }

    //TODO: i18n
    private unassignText = "(unassign)";

    //a list of all, or child system wbs items of the type that has focus
    private list: WbsVM[];

    //the lists that are bound to the droplists
    droplists: string[][] = [];

    droplistselectedindex: number = 0;

    onkeydown (e: KeyboardEvent) {
        let elm = e.target as HTMLDivElement;
        let id = elm.id;
        let wbsTypeId = id.substr(3); //id is 'wbs' + wbstypeid
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId);
        let nitems = this.droplists[ix].length;
        let updown = false;

        let key: string = e.key.toLowerCase();
        if (key.indexOf("down") >= 0) {
            e.preventDefault();
            if (this.droplistselectedindex < nitems - 1) {
                ++this.droplistselectedindex;
                updown = true;
            }
        }
        else if (key.indexOf("up") >= 0) {
            e.preventDefault();
            if (this.droplistselectedindex > 0) {
                --this.droplistselectedindex;
                updown = true;
            }
        }
        else if (key.indexOf("enter") >= 0) {
            e.preventDefault();
            if (this.droplistselectedindex >= 0 && 
                this.droplistselectedindex < nitems) {
                
                this.selectWbs(wbsTypeId, this.droplists[ix][this.droplistselectedindex]);
            }
        }

        if (updown) {
            let dropdown = document.getElementById('droplist' + wbsTypeId);
            let option = dropdown.children.item(this.droplistselectedindex) as HTMLLIElement;
            let containerheight = dropdown.offsetHeight;
            let optionheight = option.offsetHeight;
            let y = option.offsetTop;
            let scrolly = dropdown.scrollTop;
            if (y + optionheight + 6 - containerheight > scrolly)
                dropdown.scrollTo(0, y + optionheight + 6 - containerheight);
            else if (y - 4 < scrolly)
                dropdown.scrollTo(0, y - 4);
        }
    }

    //when the wbs cell gets focus or click the dropdown button
    initDropDown(wbsTypeId: string) {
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
        });

        //display the list
        this.droplistselectedindex = 0;
        this.droplists[ix] = [];
        this.droplists[ix].push(this.unassignText); //add the blank option meaning none/unassigned
        let iddix = 0;
        this.list.forEach( w => {
            ++iddix;
            this.droplists[ix].push(w.code + " " + w.name);
            if (this._wbses[ix].code == w.code && this._wbses[ix].name == w.name) {
                this.droplistselectedindex = iddix;
            }
        });
    }

    loseFocus(wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        let text = elm.innerText;
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId);
        elm.innerText = this._wbses[ix].code + " " + this._wbses[ix].name;

        return;

        /*
        //TODO: fix this - it prevents assignment after selecting from the dropdown

        //collapse the droplist
        for (let ix = 0; ix < this.droplists.length; ix++) {
            this.droplists[ix] = null;
        }

        //refresh
        let temp: WbsVM[] = [];
        for (let ix = 0; ix < this._wbses.length; ix++) {
            let wbs = new WbsVM();
            Object.assign(wbs, this._wbses[ix]); //clone
            temp.push(wbs);
        }
        this._wbses = temp;
        */
    }

    //when click a selection in the dropdown
    selectWbs(wbsTypeId: string, codeandname: string) {
        //let elm = document.getElementById("wbs" + wbsTypeId);
        //let droplist = document.getElementById("droplist" + wbsTypeId);

        //collapse the droplist
        for (let ix = 0; ix < this.droplists.length; ix++) {
            this.droplists[ix] = null;
        }

        //TODO: save change to db

        //update the ui
        let wbsType = this.library.systemWbsTypes.find( w => w.id == wbsTypeId );
        let wbs: WbsVM;
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );

        if (codeandname == this.unassignText) {
            //create a placeholder wbs
            wbs = new WbsVM();
            wbs.wbsType = wbsType;
            wbs.code = "";
            wbs.name = "";
        } else {
            wbs = this.library.systemWbses.find( w => w.code + " " + w.name == codeandname && w.wbsType.id == wbsTypeId );
        }
        
        this.item.wbses[wbsType.code] = wbs;
        this.wbses[ix] = wbs;
        //elm.innerText = wbs.code + " " + wbs.name;

        //populate up the hierarchy
        let popwbs = wbs;
        for (let wix = ix - 1; wix >= 0; wix--) {
            let wt = this._wbstypes[wix];

            if (wbs.id) {
                popwbs = popwbs.parent;
            } else {
                //create a placeholder wbs
                popwbs = new WbsVM();
                popwbs.wbsType = wt;
                popwbs.code = "";
                popwbs.name = "";
            }

            this.item.wbses[popwbs.wbsType.code] = popwbs;
            this.wbses[wix] = popwbs;
        }

        //populate down the hierarchy
        popwbs = wbs;
        for (let wix = ix + 1; wix < this.wbses.length; wix++) {
            let wt = this._wbstypes[wix];

            if (popwbs.id) {
                let wbses = this.library.systemWbses.filter( w => w.parent && w.parent.id == popwbs.id ).sort( function (wbs1: WbsVM, wbs2: WbsVM) {
                    if (wbs1.code > wbs2.code)
                        return 1;
                    if (wbs1.code < wbs2.code)
                        return -1;
                    if (wbs1.name > wbs2.name)
                        return 1;
                    if (wbs1.name < wbs2.name)
                        return -1;
                    return 0;
                });

                //TODO: handle when no child wbses exist
                popwbs = wbses[0];
            } else {
                //create a placeholder wbs
                popwbs = new WbsVM();
                popwbs.wbsType = wt;
                popwbs.code = "";
                popwbs.name = "";
            }

            this.item.wbses[popwbs.wbsType.code] = popwbs;
            this.wbses[wix] = popwbs;
        }
    }

    //when the user changes the contents of a wbs cell by typing or pasting
    filterWbs(wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        //let droplist = document.getElementById("droplist" + wbsTypeId);
        if (elm)
        {
            let text = elm.innerText.toLocaleLowerCase();

            //display the matches
            let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );
            this.droplists[ix] = [];
            this.droplistselectedindex = 0;
            this.droplists[ix].push(this.unassignText);
            this.list.forEach( w => {
                if (w.code.startsWith(text) || (w.code + " " + w.name).startsWith(text) || w.name.toLocaleLowerCase().indexOf(text) >= 0) {
                    this.droplists[ix].push(w.code + " " + w.name);
                    this.droplistselectedindex = 1;  //select the first match
                }
            });
        }
    }

    //when click a dropdown arrow button
    expandOrCollapse(wbsTypeId: string) {
        let ix = this._wbstypes.findIndex( wt => wt.id == wbsTypeId );

        if (this.droplists[ix])
            this.droplists[ix] = null;
        else {
            //this.initDropDown(wbsTypeId);
            let elm = document.getElementById('wbs' + wbsTypeId);
            if (elm)
                elm.focus();
        }
    }

    private _wbses: WbsVM[];    private _wbstypes: WbsTypeVM[];

    private findWbsTypeChild(wbsType: WbsTypeVM) : WbsTypeVM {
        return this.library.systemWbsTypes.find( w => w.parent && w.parent.code == wbsType.code);
    }

    private getWbses() : WbsVM[] {
        if (! this._wbses && this.wbsType) {
            //get wbstype hierarchy
            this._wbstypes = [];
            let wbsType = this.wbsType;  //start with the one we were given, which is the top level of the hierarchy, such as "CSI"
            while (wbsType) {
                this._wbstypes.push(wbsType);
                wbsType = this.findWbsTypeChild(wbsType);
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
            } else {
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
