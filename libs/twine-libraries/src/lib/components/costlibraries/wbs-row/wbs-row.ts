import { Component, Input, SimpleChanges, EventEmitter, Output } from "@angular/core"
import { Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { WbsType as WbsTypeVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { Wbs as WbsVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { Subject, Subscription } from "rxjs";
import { CostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service";
import { JsonPatch } from "libs/twine-persist/src/lib/CrudService";
import { SnackbarService } from "../../../common/snackbar/SnackbarService";
import { SnackbarEntryActionType, SnackbarEntryMessageType } from "../../../common/snackbar/SnackbarEntry";
import { TranslocoService } from '@ngneat/transloco';

@Component({
    selector: "wbs-row",
    templateUrl: "./wbs-row.html",
    styleUrls: [
        "./wbs-row.css"
    ]
})
export class WbsRowComponent {
    //@Input() library: LibraryDataVM;
    @Input() wbsType: WbsTypeVM;
    @Input() item: ItemVM;
    @Output() collapseLists = new EventEmitter<any>();
    @Input() collapseChildWbsLists: Subject<any>;

    private _wbses: WbsVM[];
    private _wbstypes: WbsTypeVM[];

    //TODO: i18n
    unassignText: string;
    //unassignText = "(unassign)";

    //a list of all, or child system wbs items of the type that has focus
    private list: WbsVM[];

    //the lists that are bound to the droplists
    private droplists: string[][] = [];

    //the selected index of the current dropdown list
    private droplistselectedindex: number = 0;
    private focusIsInList = false;

    private itemUpdateSub: Subscription;

    constructor(
        private itemService: CostLibraryItemService,
        private readonly snackbarService: SnackbarService,
        private readonly translation: TranslocoService) {
    }

    get id() {
        return "wbsType" + this.wbsType.id;
    }

    public myTl(key: string): string {
        return this.translation.translate('wbsRow.' + key);
    }

    ngOnInit() {
        this.unassignText = this.myTl('Unassigned_Wbs');
        if (this.collapseChildWbsLists)
            this.collapseChildWbsLists.subscribe(() => {
                //collapse dropdowns
                for (let ix = 0; ix < this.droplists.length; ix++) {
                    this.droplists[ix] = null;
                }
            });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.item && changes.item.currentValue) {
            // Reset WBS data
            this._wbses = undefined;
            this.getWbses();
        }
    }

    private dropUpOrDown(wbsComboId: string): string {
        let elm = document.getElementById(wbsComboId);

        if (elm) {
            let rcCombo = elm.getBoundingClientRect();

            //find the parent tab container
            let tab = elm;
            while (tab) {
                if (tab.id.indexOf("tab2content") >= 0) {
                    let rcTab = tab.getBoundingClientRect();

                    if (rcCombo.bottom + 100 > rcTab.bottom) {
                        //drop up!
                        let bottomPosition = rcCombo.height - 4;
                        return bottomPosition + "px";
                    }

                    //drop down!
                    return null;
                }

                tab = tab.parentElement;
            }
        }

        //drop down!
        //Actually we should never get here.
        //If we get here it means the html has been restructured in such a way that there
        //is no parent tab2content element, or there is something wrong with the combobox id passed in.
        return null;
    }

    // Snackbar stuff
    public showSnackbar(message: string, actionType: SnackbarEntryActionType, data: any = undefined) {
        this.snackbarService.show("wbs-row", SnackbarEntryMessageType.Success, message, actionType, () => { }, data);
    }

    public showSnackbarError(message: string, actionType: SnackbarEntryActionType, action: ((data) => void) | undefined = undefined, data: any = undefined) {
        this.snackbarService.show("wbs-row", SnackbarEntryMessageType.Error, message, actionType, data => { if (action) action(data); }, data);
    }

    onkeydown(e: KeyboardEvent) {
        let elm = e.target as HTMLDivElement;
        let id = elm.id;
        let wbsTypeId = id.substr(3); //id is 'wbs' + wbstypeid
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);
        let key: string = e.key.toLowerCase();

        if (key.indexOf("tab") >= 0)
            return;

        if (!this.droplists[level]) {
            if (key.indexOf("tab") < 0 &&
                key.indexOf("shift") < 0) {
                this.initDropDown(null, wbsTypeId);
                return;
            }
        }

        if (!this.droplists[level]) {
            return;
        }

        let nitems = this.droplists[level].length;
        let updown = false;

        if (key.indexOf("down") >= 0) {
            e.preventDefault();
            if (this.droplistselectedindex < nitems - 1) {
                ++this.droplistselectedindex;
                updown = true;
                this.focusIsInList = true;
                //elm.blur();
            }
        }
        else if (key.indexOf("up") >= 0) {
            e.preventDefault();
            if (this.droplistselectedindex > 0) {
                --this.droplistselectedindex;
                updown = true;
                this.focusIsInList = true;
            }
            else {
                this.focusIsInList = false;
                //elm.focus();
            }
        }
        else if (key.indexOf("enter") >= 0 || (this.focusIsInList && key == " ")) {
            e.preventDefault();
            if (this.droplistselectedindex >= 0 &&
                this.droplistselectedindex < nitems) {

                this.focusIsInList = false;
                this.selectWbs(wbsTypeId, this.droplists[level][this.droplistselectedindex]);
                //elm.focus();
            }
        }
        else {
            this.focusIsInList = false;
        }

        if (updown) {
            let dropdown = document.getElementById('droplist' + wbsTypeId);
            if (dropdown) {
                let option = dropdown.children.item(this.droplistselectedindex) as HTMLLIElement;
                let containerheight = dropdown.offsetHeight;
                let optionheight = option.offsetHeight;
                let y = option.offsetTop;
                let scrolly = dropdown.scrollTop;

                //the 4 below is related to the top and bottom padding of the dropdown <ul> container
                //the 6 was adjusted from 4 to get the selected <li> to scroll to the exact correct position relative to the bottom of the <ul>
                //not really sure why 6 is needed instead of 4

                if (y + optionheight + 6 - containerheight > scrolly)
                    dropdown.scrollTo(0, y + optionheight + 6 - containerheight);
                else if (y - 4 < scrolly)
                    dropdown.scrollTo(0, y - 4);
            }
        }
    }

    compareWbs(wbs1: WbsVM, wbs2: WbsVM) {
        if (wbs1.code > wbs2.code)
            return 1;
        if (wbs1.code < wbs2.code)
            return -1;
        if (wbs1.name > wbs2.name)
            return 1;
        if (wbs1.name < wbs2.name)
            return -1;
        return 0;
    }

    //cancel bubble so the parent can know it was an outside click
    clickWbsCell(evt: MouseEvent) {
        if (evt) {
            evt.cancelBubble = true;
            evt.stopPropagation();
        }
    }

    isTypeSelected(wbsTypeId: string) {
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);

        if (level >= 0 && this.droplists[level]) {
            return true;
        }

        return false;
    }

    //when the wbs cell gets focus or click the dropdown button
    initDropDown(evt: MouseEvent, wbsTypeId: string) {
        if (evt) {
            evt.cancelBubble = true;
            evt.stopPropagation();
        }

        this.collapseLists.emit(1);

        //get the index of this wbstype
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);
        const wbsType = this._wbstypes[level];

        //start with nothing
        this.list = null;

        if (level > 0) {
            //get child wbs items for this type
            let parentWbs = this.wbses[level - 1];
            let parentId = parentWbs.id;
            if (parentId)
                this.list = wbsType.wbses.filter(w => w.parent.id == parentId && this.wbsHasCompletePath(w));
        }

        if (!this.list && wbsType) {
            //get all wbs items for this type
            this.list = wbsType.wbses.filter(w => w.wbsType && w.wbsType.id == wbsTypeId && this.wbsHasCompletePath(w));
        }

        //sort the wbs by code, then by name
        if (this.list)
            this.list.sort(this.compareWbs);

        //display the list
        this.droplistselectedindex = 0;
        this.droplists[level] = [];
        this.droplists[level].push(this.unassignText); //add the blank option meaning none/unassigned
        let iddix = 0;
        if (this.list) {
            this.list.forEach(w => {
                ++iddix;
                this.droplists[level].push(w.code + " " + w.name);
                if (this._wbses[level].code == w.code && this._wbses[level].name == w.name) {
                    this.droplistselectedindex = iddix;
                }
            });
        }
    }

    //when a wbs box loses focus
    loseFocus(evt: FocusEvent, wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);

        //don't collapse or do anything if the dropdown has focus
        if (this.droplists[level] && this.focusIsInList)
            return;

        //revert the text in case no selection is made
        elm.innerText = this._wbses[level].code + " " + this._wbses[level].name;

        /*
        //determine if lost focus is due to clicking on another wbs or not
        let loser = evt.relatedTarget as HTMLElement;
        if (! loser || ! loser.id.startsWith("wbs")) {
            //delay collapsing the dropdown, allowing a selection to be made before it disappears
            setTimeout(() => {
                this.collapseLists.emit(1);
            }, 100);
        }
        */
        this.collapseLists.emit(1);
    }

    // create a placeholder wbs that has the given wbsType
    // this is used for wbs types that are unnassigned on the item
    private createPlaceHolder(wbsType: WbsTypeVM) {
        let wbs = new WbsVM();
        wbs.wbsType = wbsType;
        wbs.id = "";
        wbs.code = "";
        wbs.name = "";

        return wbs;
    }

    //when click a selection in the dropdown
    selectWbs(wbsTypeId: string, codeandname: string) {
        let tempWbses: WbsVM[] = [];

        //initialize tempWbses with existing
        tempWbses = this.wbses.slice();

        //collapse the droplist
        for (let ix = 0; ix < this.droplists.length; ix++) {
            this.droplists[ix] = null;
        }

        //let wbsType = this.library.systemWbsTypes.find( w => w.id == wbsTypeId );
        let wbs: WbsVM;
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);
        let wbsType = this._wbstypes[level];

        let removing = false;
        //unassigned or assigned wbs
        if (codeandname == this.unassignText) {
            wbs = this.createPlaceHolder(wbsType);
            removing = true;
        } else {
            wbs = wbsType.wbses.find(w => w.code + " " + w.name == codeandname);
        }

        //if no change, we're done
        if (wbs.id == this.wbses[level].id)
            return;

        tempWbses[level] = wbs;

        let popwbs = wbs;

        //if selecting from unassigned, we need to fill the hierarchy upwards of the one selected
        if (!this.wbses[level].id) {
            popwbs = wbs;
            //find the parent wbses
            for (let wix = level - 1; wix >= 0; wix--) {
                let wt = this._wbstypes[wix];

                if (popwbs.id && popwbs.parent) {
                    popwbs = popwbs.parent;
                } else {
                    popwbs = this.createPlaceHolder(wt);
                }

                tempWbses[wix] = popwbs;
            }
        }

        popwbs = wbs;

        let pathToBottom = this.findFirstCompletePath(popwbs);
        if (pathToBottom) {
            tempWbses = pathToBottom;
            popwbs = pathToBottom.last();
        } else {
            //find the bottom level wbs to assign on the item
            for (let wix = level + 1; wix < this.wbses.length; wix++) {
                let wt = this._wbstypes[wix];

                if (popwbs.id) {
                    //find the first child (as sorted by code and name)
                    //let wbses = this.library.systemWbses.filter( w => w.parent && w.parent.id == popwbs.id ).sort(this.compareWbs);
                    let wbses: WbsVM[] = [];
                    if (wt && wt.wbses)
                        wbses = wt.wbses.filter(w => w.parent && w.parent.id == popwbs.id).sort(this.compareWbs);

                    //if no child wbses exist
                    if (wbses.length == 0)
                        popwbs = this.createPlaceHolder(wt);
                    else
                        popwbs = wbses[0];
                } else {
                    popwbs = this.createPlaceHolder(wt);
                }

                tempWbses[wix] = popwbs;
            }
        }

        //popwbs now contains the bottom level wbs, which is the one attached to the item that we save
        //popwbs could be just a placeholder with no id, which means unassigned
        let bottomwbs = popwbs;
        let bottomlevel = this._wbstypes.findIndex(wt => wt.id == bottomwbs.wbsType.id);

        //incomplete hierarchy
        if (wbs.id && !bottomwbs.id) {
            this.showSnackbar(this.myTl('incompleteHierarchyWarning'), SnackbarEntryActionType.None);

            //display what we got
            this._wbses = tempWbses.slice();
            return;
        }

        //if no change, we're done
        if (bottomwbs.id == this.wbses[this.wbses.length - 1].id)
            return;

        //TODO: remove this temporary condition when we stop using mock data
        if (bottomwbs.wbsType.id.length > 3) {

            //save change to db
            let patch = new JsonPatch();
            if (bottomwbs.id) {
                patch.add("workBreakDownIds/" + bottomwbs.wbsType.code, bottomwbs.id); //add or update
                //patch.replace("workBreakdownIds", { [bottomwbs.wbsType.code] : bottomwbs.id }); //add or update
            } else {
                let replaceWithEmptyInsteadOfRemove = true;

                if (replaceWithEmptyInsteadOfRemove) {
                    patch.replace("workBreakDownIds/" + bottomwbs.wbsType.code, ""); // this is a hack to deal with remove not working
                } else {
                    patch.remove("workBreakDownIds/" + bottomwbs.wbsType.code);
                }
            }

            this.itemUpdateSub = this.itemService.update(this.item.id, patch).subscribe(data => {
                //success, so update the local wbs and view model

                //the assigned wbs
                this.wbses[bottomlevel] = bottomwbs;
                //update the view model
                this.item.wbses[bottomwbs.wbsType.code] = bottomwbs;

                //populate up the hierarchy
                let popwbs = bottomwbs;
                for (let wix = bottomlevel - 1; wix >= 0; wix--) {
                    let wt = this._wbstypes[wix];

                    if (popwbs.id) {
                        popwbs = popwbs.parent;
                    } else {
                        popwbs = this.createPlaceHolder(wt);
                    }

                    this.item.wbses[popwbs.wbsType.code] = popwbs;
                    this.wbses[wix] = popwbs;
                }
                if (removing) {
                    // Also clear it
                    // Rich: Please double check
                    this.wbses.forEach(wbs => delete (this.item.wbses[wbs.wbsType.code]));
                }
            },
                error => {
                    //let user know
                    this.showSnackbarError(this.myTl('wbsAssignmentUpdateError'), SnackbarEntryActionType.None);
                    console.log("error updating item wbs assignment" + error);
                });

            //TODO: remove this when we stop using mock data
        } else {
            //the assigned wbs
            this.wbses[bottomlevel] = bottomwbs;
            //update the view model
            this.item.wbses[bottomwbs.wbsType.code] = bottomwbs;

            //populate up the hierarchy
            let popwbs = bottomwbs;
            for (let wix = bottomlevel - 1; wix >= 0; wix--) {
                let wt = this._wbstypes[wix];

                if (popwbs.id) {
                    popwbs = popwbs.parent;
                } else {
                    popwbs = this.createPlaceHolder(wt);
                }

                this.item.wbses[popwbs.wbsType.code] = popwbs;
                this.wbses[wix] = popwbs;
            }
        }
    }

    //when the user changes the contents of a wbs cell by typing or pasting
    filterWbs(wbsTypeId: string) {
        let elm = document.getElementById("wbs" + wbsTypeId);
        if (elm) {
            let text = elm.innerText.toLocaleLowerCase();

            //display the matches
            const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);
            this.droplists[level] = [];
            this.droplistselectedindex = 0;
            this.droplists[level].push(this.unassignText);
            if (this.list) {
                this.list.forEach(w => {
                    if (w.code.startsWith(text) || (w.code + " " + w.name).startsWith(text) || w.name.toLocaleLowerCase().indexOf(text) >= 0) {
                        this.droplists[level].push(w.code + " " + w.name);
                        this.droplistselectedindex = 1;  //select the first match
                    }
                });
            }
        }
    }

    //when click a dropdown arrow button
    expandOrCollapse(evt: MouseEvent, wbsTypeId: string) {
        const level = this._wbstypes.findIndex(wt => wt.id == wbsTypeId);

        if (this.droplists[level]) {
            this.droplists[level] = null;
        } else {
            /*
            if (evt) {
                //tests don't like setTimeout???
                //this.initDropDown(wbsTypeId);
                setTimeout(() => {
                    let elm = document.getElementById('wbs' + wbsTypeId);
                    if (elm) {
                        elm.focus();
                    }
                }, 150);
            } else {
                //for tests - with no setTimeout
                let elm = document.getElementById('wbs' + wbsTypeId);
                if (elm) {
                    elm.focus();
                }
            }
            */
            this.initDropDown(null, wbsTypeId);
        }

        let elm = document.getElementById("wbs" + wbsTypeId);
        if (elm)
            elm.focus();

        if (evt) {
            evt.cancelBubble = true;
            evt.stopPropagation();
        }
    }

    /*
    private findWbsTypeChild(wbsTypeCode: string) : WbsTypeVM {
        return this.library.systemWbsTypes.find( w => w.parent && w.parent.code == wbsTypeCode);
    }
    */

    private setUpWbsTypes() {
        if (this.wbsType.wbsHierarchy)
            this._wbstypes = this.wbsType.wbsHierarchy.wbsTypes;
        else
            this._wbstypes = [this.wbsType];
    }

    //get the wbstypes and wbses for this.wbsType
    //if this.wbsType is hierarchical we get the entire hierarchy
    private getWbses(): WbsVM[] {
        if (!this._wbses && this.wbsType) {
            //get wbstype hierarchy
            /*
            this._wbstypes = [];
            let wbsType = this.wbsType;  //start with the one we were given, which is the top level of the hierarchy, such as "CSI"
            while (wbsType) {
                this._wbstypes.push(wbsType);
                wbsType = this.findWbsTypeChild(wbsType.code);
            }
            */
            this.setUpWbsTypes();

            //get item wbses
            this._wbses = [];
            let bottomType = this._wbstypes.last(); // the bottom level of the hierarchy
            if (Object.keys(this.item.wbses).find(c => c == bottomType.code)) {
                let itemWbs = this.item.wbses[bottomType.code];  // items are only attached to the bottom level of a hierarchy
                while (itemWbs) {
                    this._wbses.push(itemWbs);
                    itemWbs = itemWbs.parent;
                }

                this._wbses.reverse();
            } else {
                //create placeholders for unassigned wbs
                /*
                let itemWbsType = bottomType;
                while (itemWbsType) {
                    let placeholder = this.createPlaceHolder(itemWbsType);
                    this._wbses.push(placeholder);
                    itemWbsType = itemWbsType.parent;
                    if (this._wbstypes.length > 1 && itemWbsType && ! itemWbsType.parent) //don't output the top type of hierarchical wbstypes e.g. "CSI"
                        break;
                }
                */
                this._wbstypes.forEach(wt => this._wbses.push(this.createPlaceHolder(wt)));
            }

            /*
            this._wbses = this._wbses.reverse();
            //for hierarchical wbs, remove the top level e.g. "CSI"
            if (this._wbstypes.length > 1) {
                this._wbstypes.splice(0, 1);
            }
            */
        }

        return this._wbses;
    }

    get wbses(): WbsVM[] {
        return this.getWbses();
    }

    ngOnDestroy() {
        if (this.itemUpdateSub)
            this.itemUpdateSub.unsubscribe();
    }

    wbsHasCompletePath(wbs: WbsVM): boolean {
        return this.findFirstCompletePath(wbs) != undefined;
    }

    findFirstCompletePath(wbsStart: WbsVM): WbsVM[] {
        let results: WbsVM[] = [];

        if (this.findFirstLower(wbsStart, results)) {
            results.reverse();
            return results;
        }

        return undefined;
    }

    private findFirstLower(wbs: WbsVM, results: WbsVM[]): boolean {
        let index = this._wbstypes.indexOf(wbs.wbsType);
        // is this the bottom?
        if (index + 1 === this._wbstypes.length) {
            results.push(wbs);
            return true;
        }

        let wbses = this._wbstypes[index + 1].wbses.filter(w => w.parent && w.parent.id == wbs.id).sort(this.compareWbs);
        if (wbses.length === 0)
            return false;

        for (let ix = 0; ix < wbses.length; ++ix) {
            let found = this.findFirstLower(wbses[ix], results);
            if (found) {
                results.push(wbs);
                return true;
            }
        }

        return false;
    }
}
