import { Component, Input, SimpleChanges, EventEmitter, Output, OnChanges, OnInit, OnDestroy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { AssembliesFacade, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FieldPath, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { SnackbarService } from '../snackbar/snackbar.service';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../snackbar/snackbar-entry';
import { TranslocoService } from '@ngneat/transloco';
import { Item, WbsHierarchy, WbsType, WbsItem } from './wbs-row-interfaces';
import { take, takeUntil } from 'rxjs/operators';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { KeyboardEventKey } from '../common/keyboard';
import { ItemDto } from '@hcworkspace/ecui/shared/cost-library/data-access';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'wbs-row',
  templateUrl: './wbs-row.html',
  styleUrls: ['./wbs-row.css']
})
export class WbsRowComponent implements OnChanges, OnInit, OnDestroy {
  @Input() updateToService = true; // set to false on input if this is estmate data
  @Input() wbsHierarchy: WbsHierarchy;
  @Input() item: Item;
  @Output() collapseLists = new EventEmitter<any>();
  @Output() select = new EventEmitter();
  @Output() selectedWbs = new EventEmitter();
  @Input() collapseChildWbsLists: Subject<any>;
  @Input() isItemExplorer = false;
  private _wbsItems: WbsItem[];
  private _wbsTypes: WbsType[];
  @Input() updateToAssemblyService = false;
  @Input() isDisable = false;

  unassignText: string;
  //unassignText = "(Unassigned)";

  //a list of all, or child system wbs items of the type that has focus
  private list: WbsItem[];

  //the lists that are bound to the droplists
  public droplists: string[][] = [];

  //the selected index of the current dropdown list
  public droplistselectedindex = 0;
  private focusIsInList = false;
  escKeyPressed = false;
  wbsTypeId: string;

  private itemUpdateSub: Subscription;
  private ngUnSubscribe = new Subject<void>();

  constructor(
    private itemService: CostLibraryItemService,
    private readonly snackbarService: SnackbarService,
    private readonly translation: TranslocoService,
    private assembliesFacade: AssembliesFacade
  ) {}

  get id() {
    return 'wbsType' + this.wbsHierarchy.id;
  }

  public translate(key: string): string {
    return this.translation.translate('wbsRow.' + key);
  }

  ngOnInit() {
    this.unassignText = this.translate('Unassigned_Wbs');
    if (this.collapseChildWbsLists)
      this.collapseChildWbsLists.subscribe(() => {
        //collapse dropdowns
        for (let ix = 0; ix < this.droplists.length; ix++) {
          this.droplists[ix] = null;
        }
      });
    
    this.assembliesFacade?.updateAssemblyError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.updatingAssembly'), SnackbarEntryMessageType.Error);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.item && changes.item.currentValue) {
      // Reset WBS data
      this._wbsItems = undefined;
      this.getWbsItems();
    }
  }

  private dropUpOrDown(wbsComboId: string): string {
    const elm = document.getElementById(wbsComboId);

    if (elm) {
      const rcCombo = elm?.getBoundingClientRect();

      //find the parent tab container
      let tab = elm;
      while (tab) {
        if (tab.id.indexOf('tab2content') >= 0) {
          const rcTab = tab?.getBoundingClientRect();

          if (rcCombo.bottom + 100 > rcTab.bottom) {
            //drop up!
            const bottomPosition = rcCombo.height - 4;
            return bottomPosition + 'px';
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
  // tslint:disable-next-line: no-unnecessary-initializer
  public showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None, data: any = undefined) {
    this.snackbarService.show('wbs-row', messageType, message, actionType, () => {}, data);
  }

  public showSnackbarError(
    message: string,
    actionType = SnackbarEntryActionType.None,
    // tslint:disable-next-line: no-unnecessary-initializer
    action: ((data) => void) | undefined = undefined, data: any = undefined
  ) {
    this.snackbarService.show(
      'wbs-row',
      SnackbarEntryMessageType.Error,
      message,
      actionType,
      data => {
        if (action) action(data);
      },
      data
    );
  }

  onkeydown(e: KeyboardEvent) {
    const elm = e.target as HTMLDivElement;
    const id = elm.id;
    const wbsTypeId = id.substr(3); //id is 'wbs' + wbstypeid
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
    const key: string = FieldUtils.toLocaleLowerCase(e.key);
    
    if (key.indexOf('tab') >= 0) return;

    if (!this.droplists[level]) {
      if (key.indexOf('tab') < 0 && key.indexOf('shift') < 0 && e.key !== KeyboardEventKey.Escape) {
        this.initDropDown(null, wbsTypeId);
        return;
      }
    }

    if (e.key === KeyboardEventKey.Escape) {
      const input = document.getElementById('wbs' + wbsTypeId) as HTMLInputElement;
      this.escKeyPressed = true;
      this.wbsTypeId = wbsTypeId;
      // collapse dropdown
      this.droplists[level] = null;
      if(this.isItemExplorer && this._wbsItems[level].code === '') {
        input.value = this.unassignText;
      }
      else {
        input.value = this._wbsItems[level].id === '' ? this.unassignText : this._wbsItems[level].code + ' ' + this._wbsItems[level].name;
      }
      
    }

    if (!this.droplists[level]) {
      return;
    }

    const nitems = this.droplists[level].length;
    let updown = false;

    if (key.indexOf('down') >= 0) {
      e.preventDefault();
      if (this.droplistselectedindex < nitems - 1) {
        ++this.droplistselectedindex;
        updown = true;
        this.focusIsInList = true;
        //elm.blur();
      }
    } else if (key.indexOf('up') >= 0) {
      e.preventDefault();
      if (this.droplistselectedindex > 0) {
        --this.droplistselectedindex;
        updown = true;
        this.focusIsInList = true;
      } else {
        this.focusIsInList = false;
        //elm.focus();
      }
    } else if (key.indexOf('enter') >= 0 || (this.focusIsInList && key === ' ')) {
      e.preventDefault();
      if (this.droplistselectedindex >= 0 && this.droplistselectedindex < nitems) {
        this.focusIsInList = false;
        this.selectWbs(wbsTypeId, this.droplists[level][this.droplistselectedindex]);
        //elm.focus();
      }
    } else {
      this.focusIsInList = false;
    }

    if (updown) {
      const dropdown = document.getElementById('droplist' + wbsTypeId);
      if (dropdown) {
        const option = dropdown.children.item(this.droplistselectedindex) as HTMLLIElement;
        if (option) {
          const containerheight = dropdown.offsetHeight;
          const optionheight = option.offsetHeight;
          const y = option.offsetTop;
          const scrolly = dropdown.scrollTop;

          //the 4 below is related to the top and bottom padding of the dropdown <ul> container
          //the 6 was adjusted from 4 to get the selected <li> to scroll to the exact correct position relative to the bottom of the <ul>
          //not really sure why 6 is needed instead of 4

          if (y + optionheight + 6 - containerheight > scrolly)
            dropdown.scrollTo(0, y + optionheight + 6 - containerheight);
          else if (y - 4 < scrolly) dropdown.scrollTo(0, y - 4);
        }
      }
    }
  }

  //cancel bubble so the parent can know it was an outside click
  clickWbsCell(evt: MouseEvent) {
    if (evt) {
      evt.cancelBubble = true;
      evt.stopPropagation();
    }
  }

  isTypeSelected(wbsTypeId: string) {
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
    const level1 = this._wbsTypes.findIndex(wt => wt.id === this.wbsTypeId)

    if (level >= 0 && this.droplists[level] || (level === level1 && this.escKeyPressed)) {
      return true;
    }

    return false;
  }

  //when the wbs cell gets focus or click the dropdown button
  initDropDown(evt: MouseEvent, wbsTypeId: string) {
    const input = document.getElementById('wbs' + wbsTypeId) as HTMLInputElement;
    if (input && !this.escKeyPressed) {
       input.select()
    }
    this.select.emit();
    if (evt) {
      evt.cancelBubble = true;
      evt.stopPropagation();
    }

    if (this.collapseLists) this.collapseLists.emit(1);

    //get the index of this wbstype
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
    const wbsType = this._wbsTypes[level];

    //start with nothing
    this.list = null;

    if (level > 0) {
      //get child wbs items for this type
      const parentWbs = this.wbsItems[level - 1];
      const parentId = parentWbs.id;
      if (parentId) 
        this.list = wbsType.wbsItems.filter(w => w.parentWbsItem && w.parentWbsItem.id === parentId && this.wbsHasCompletePath(w));
    }

    if (!this.list && wbsType) {
      // Get all wbs items for this type.
      // The filtering out of "isUnassignedWbsItem" is for when using this component with estimate data.
      // The unassigned item will be put back later by createPlaceHolder().
      this.list = wbsType.wbsItems.filter(
        w => w.wbsType && w.wbsType.id === wbsTypeId && !w.isUnassignedWbsItem && this.wbsHasCompletePath(w)
      );
    }

    //sort the wbs by code, then by name
    if (this.list) 
      this.list.sort(FieldUtils.compareCodeAndName);

    //display the list
    this.droplistselectedindex = 0;
    this.droplists[level] = [];
    this.droplists[level].push(this.unassignText); //add the blank option meaning none/unassigned
    let iddix = 0;
    if (this.list) {
      this.list.forEach(w => {
        ++iddix;
        this.droplists[level].push(w.code + ' ' + w.name);
        if (this._wbsItems[level].code === w.code && this._wbsItems[level].name === w.name) {
          this.droplistselectedindex = iddix;
        }
      });
    }
    this.escKeyPressed = false
  }

  //when a wbs box loses focus
  loseFocus(evt: FocusEvent, wbsTypeId: string) {
    this.escKeyPressed = false
    const input = document.getElementById('wbs' + wbsTypeId) as HTMLInputElement;
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);

    //don't collapse or do anything if the dropdown has focus
    if (this.droplists[level] && this.focusIsInList) 
      return;

    //revert the text in case no selection is made
    input.value =
      this._wbsItems[level].id === '' ? this.unassignText : this._wbsItems[level].code + ' ' + this._wbsItems[level].name;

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
    if (this.collapseLists) this.collapseLists.emit(1);
  }

  // create a placeholder wbs that has the given wbsType
  // this is used for wbs types that are unnassigned on the item
  private createPlaceHolder(wbsType: WbsType): WbsItem {
    //this is for estimate data
    if (!this.isItemExplorer) {
      const unassignedWbsItem = wbsType.unassignedWbsItem;
      if (unassignedWbsItem) 
          return unassignedWbsItem;
    }

    //this is for cost library data
    const wbs = {} as WbsItem;
    wbs.wbsType = wbsType;
    wbs.id = '';
    wbs.code = '';
    wbs.name = '';

    return wbs;
  }

  //when click a selection in the dropdown
  selectWbs(wbsTypeId: string, codeandname: string) {
    let tempWbses: WbsItem[] = [];

    //initialize tempWbses with existing
    tempWbses = this.wbsItems.slice();

    //collapse the droplist
    for (let ix = 0; ix < this.droplists.length; ix++) {
      this.droplists[ix] = null;
    }

    //let wbsType = this.library.systemWbsTypes.find( w => w.id == wbsTypeId );
    let wbs: WbsItem;
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
    const wbsType = this._wbsTypes[level];

    let removing = false;
    //unassigned or assigned wbs
    if (codeandname === this.unassignText) {
      if (this.isItemExplorer) {
        wbs = wbsType.unassignedWbsItem;
      } else {
        wbs = this.createPlaceHolder(wbsType);
      }
      // Commented out because createPlaceHolder casts {} as WbsItem hence no toDto(), causing problem for change history in ECH
      //this.createPlaceHolder(wbsType);
      removing = true;
    } else {
      wbs = wbsType.wbsItems.find(w => w.code + ' ' + w.name === codeandname);
    }

    //if no change, we're done
    if (wbs.id === this.wbsItems[level].id) 
      return;
    else {
      this.selectedWbs.emit();
    }

    tempWbses[level] = wbs;

    let popwbs = wbs;

    //if selecting from unassigned, we need to fill the hierarchy upwards of the one selected
    if (!this.wbsItems[level].id) {
      popwbs = wbs;
      //find the parent wbses
      for (let wix = level - 1; wix >= 0; wix--) {
        const wt = this._wbsTypes[wix];

        if (popwbs.id && popwbs.parentWbsItem) {
          popwbs = popwbs.parentWbsItem;
        } else {
          popwbs = this.createPlaceHolder(wt);
        }

        tempWbses[wix] = popwbs;
      }
    }

    popwbs = wbs;

    const pathToBottom = this.findFirstCompletePath(popwbs);
    if (pathToBottom) {
      tempWbses = pathToBottom;
      popwbs = pathToBottom.last();
    } else {
      //find the bottom level wbs to assign on the item
      for (let wix = level + 1; wix < this.wbsItems.length; wix++) {
        const wt = this._wbsTypes[wix];

        if (popwbs.id) {
          //find the first child (as sorted by code and name)
          //let wbses = this.library.systemWbses.filter( w => w.parentWbsItem && w.parentWbsItem.id == popwbs.id ).sort(this.compareWbs);
          let wbsItems: WbsItem[] = [];
          if (wt && wt.wbsItems) 
            wbsItems = wt.wbsItems.filter(w => w.parentWbsItem && w.parentWbsItem.id === popwbs.id).sort(FieldUtils.compareCodeAndName);

          //if no child wbses exist
          if (wbsItems.length === 0) 
            popwbs = this.createPlaceHolder(wt);
          else 
            popwbs = wbsItems[0];
        } else {
          popwbs = this.createPlaceHolder(wt);
        }

        tempWbses[wix] = popwbs;
      }
    }

    //popwbs now contains the bottom level wbs, which is the one attached to the item that we save
    //popwbs could be just a placeholder with no id, which means unassigned
    const bottomwbs = popwbs;
    const bottomlevel = this._wbsTypes.findIndex(wt => wt.id === bottomwbs.wbsType.id);

    //incomplete hierarchy
    if (wbs.id && !bottomwbs.id) {
      this.showSnackbar(this.translate('incompleteHierarchyWarning'));

      //display what we got
      this._wbsItems = tempWbses.slice();
      return;
    }

    //if no change, we're done
    if (bottomwbs.id === this.wbsItems[this.wbsItems.length - 1].id) 
      return;

    this.selectedWbs.emit();

    //prevent tests and mock data from updating to service
    if (this.updateToService) {
      //TODO: cleanup wbses
      const patchProperty = FieldPath.nameof<ItemDto>("workBreakDownIds");
      //save change to db
      const patch = new JsonPatch();
      if (bottomwbs.id) {
        patch.add(patchProperty + "/" + bottomwbs.wbsType.code, bottomwbs.id); //add or update
        //patch.replace(patchProperty, { [bottomwbs.wbsType.code] : bottomwbs.id }); //add or update
      } else {
        const replaceWithEmptyInsteadOfRemove = true;

        if (replaceWithEmptyInsteadOfRemove) {
          patch.replace(patchProperty + "/" + bottomwbs.wbsType.code, ''); // this is a hack to deal with remove not working
        } else {
          patch.remove(patchProperty + "/" + bottomwbs.wbsType.code);
        }
      }

      this.itemUpdateSub = this.itemService.update(this.item.id, patch).subscribe(
        data => {
          //success, so update the local wbs and view model

          //the assigned wbs
          this.wbsItems[bottomlevel] = bottomwbs;
          //update the view model
          this.item.assignWbsItemByWbsTypeCode(bottomwbs.wbsType.code, bottomwbs);

          //populate up the hierarchy
          let popwbs = bottomwbs;
          for (let wix = bottomlevel - 1; wix >= 0; wix--) {
            const wt = this._wbsTypes[wix];

            if (popwbs.id) {
              popwbs = popwbs.parentWbsItem;
            } else {
              popwbs = this.createPlaceHolder(wt);
            }

            //this.item.assignWbsItemByWbsTypeCode(popwbs.wbsType.code, popwbs);
            this.wbsItems[wix] = popwbs;
          }

          if (removing) {
            // Also clear it
            //this.wbses.forEach(wbs => this.item.assignWbsItemByWbsTypeCode(wbs.wbsType.code, undefined));
            this.item.assignWbsItemByWbsTypeCode(bottomwbs.wbsType.code, undefined);
          }
        },
        error => {
          //let user know
          if (error != undefined) {
            this.showSnackbarError(this.translate('wbsAssignmentUpdateError'));
            console.log('error updating item wbs assignment' + error);
          }
        }
      );
      //TODO: assembly wbs
    } else if (this.updateToAssemblyService) {
      const patchProperty = FieldPath.nameof<AssemblyDto>("workBreakDownIds");
      //save change to db
      const patch = new JsonPatch();
      if (bottomwbs.id) {
        patch.add(patchProperty + "/" + bottomwbs.wbsType.code, bottomwbs.id); //add or update
      } else {
        const replaceWithEmptyInsteadOfRemove = true;

        if (replaceWithEmptyInsteadOfRemove) {
          patch.replace(patchProperty + "/"  + bottomwbs.wbsType.code, ''); // this is a hack to deal with remove not working
        } else {
          patch.remove(patchProperty + "/" + bottomwbs.wbsType.code);
        }
      }
      if (patch.items.length > 0) {
        this.assembliesFacade.updateAssembly(this.item.id, patch);
        this.assembliesFacade.updatedAssembly$.pipe(take(1)).subscribe(updatedAssembly => {
          if (updatedAssembly) {
            //success, so update the local wbs and view model

            //the assigned wbs
            this.wbsItems[bottomlevel] = bottomwbs;

            //update the view model
            this.item.assignWbsItemByWbsTypeCode(bottomwbs.wbsType.code, bottomwbs);

            //populate up the hierarchy
            let popwbs = bottomwbs;
            for (let wix = bottomlevel - 1; wix >= 0; wix--) {
              const wt = this._wbsTypes[wix];

              if (popwbs.id) {
                popwbs = popwbs.parentWbsItem;
              } else {
                popwbs = this.createPlaceHolder(wt);
              }

              //this.item.assignWbsItemByWbsTypeCode(popwbs.wbsType.code, popwbs);

              this.wbsItems[wix] = popwbs;
            }

            if (removing) {
              // Also clear it
              //this.wbses.forEach(wbs => this.item.assignWbsItemByWbsTypeCode(wbs.wbsType.code, undefined));
              this.item.assignWbsItemByWbsTypeCode(bottomwbs.wbsType.code, undefined);
            }
          }
        });
      }
    } else {
      //the assigned wbs
      this.wbsItems[bottomlevel] = bottomwbs;
      //update the view model
      this.item.assignWbsItemByWbsTypeCode(bottomwbs.wbsType.code, bottomwbs);

      //populate up the hierarchy
      let popwbs = bottomwbs;
      for (let wix = bottomlevel - 1; wix >= 0; wix--) {
        const wt = this._wbsTypes[wix];

        if (popwbs.id) {
          popwbs = popwbs.parentWbsItem;
        } else {
          popwbs = this.createPlaceHolder(wt);
        }

        //this.item.assignWbsItemByWbsTypeCode(popwbs.wbsType.code, popwbs);
        this.wbsItems[wix] = popwbs;
      }

      for (let wix = 0; wix < bottomlevel; ++wix) {
        this.wbsItems[wix+1].parentWbsItem = this.wbsItems[wix];
      }
    }
  }

  //when the user changes the contents of a wbs cell by typing or pasting
  filterWbs(wbsTypeId: string) {
    const input = document.getElementById('wbs' + wbsTypeId) as HTMLInputElement;
    if (input) {
      const text = FieldUtils.toLocaleLowerCase(input.value);
      
      //display the matches
      const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
      this.droplists[level] = [];
      this.droplistselectedindex = 0;
      this.droplists[level].push(this.unassignText);

      if (this.list) {
        this.list.forEach(w => {
          const code = FieldUtils.toLocaleLowerCase(w.code);
          const name = FieldUtils.toLocaleLowerCase(w.name);
          if (code.includes(text) || (code + ' ' + name).includes(text) || name.indexOf(text) >= 0) {
            this.droplists[level].push(w.code + ' ' + w.name);
            this.droplistselectedindex = 1; //select the first match
          }
        });
      }
    }
  }

  //when click a dropdown arrow button
  expandOrCollapse(evt: MouseEvent, wbsTypeId: string) {
    const level = this._wbsTypes.findIndex(wt => wt.id === wbsTypeId);
    let expandedWbsType = this.list && this.list.length ? this.list[0].wbsType.id : undefined;

    if (expandedWbsType == wbsTypeId || this.droplists[level]) {
      this.droplists[level] = null;
      this.list = null;
      if (this.collapseLists)
        this.collapseLists.emit(1);
    } else {
      this.initDropDown(null, wbsTypeId);
    }

    const elm = document.getElementById('wbs' + wbsTypeId);
    if (elm) elm.focus();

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
    if (this.wbsHierarchy) 
        this._wbsTypes = this.wbsHierarchy.wbsTypes;
    else 
        this._wbsTypes = [];
  }

  //get the wbstypes and wbses for this.wbsType
  //if this.wbsType is hierarchical we get the entire hierarchy
  private getWbsItems(): WbsItem[] {
    if (!this._wbsItems && this.wbsHierarchy) {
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

      //get item wbsItems
      this._wbsItems = [];
      const bottomType = this._wbsTypes.last(); // the bottom level of the hierarchy
      if (this.item && this.item.hasWbsItemByWbsTypeCode(bottomType.code)) {
        let itemWbs = this.item.getWbsItemByWbsTypeCode(bottomType.code); // items are only attached to the bottom level of a hierarchy
        while (itemWbs) {
          this._wbsItems.push(itemWbs);
          itemWbs = itemWbs.parentWbsItem;
        }

        this._wbsItems.reverse();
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
        this._wbsTypes.forEach(wt => this._wbsItems.push(this.createPlaceHolder(wt)));
      }

      /*
            this._wbses = this._wbses.reverse();
            //for hierarchical wbs, remove the top level e.g. "CSI"
            if (this._wbstypes.length > 1) {
                this._wbstypes.splice(0, 1);
            }
            */
    }

    return this._wbsItems;
  }

  get wbsItems(): WbsItem[] {
    return this.getWbsItems();
  }

  ngOnDestroy() {
    if (this.itemUpdateSub) this.itemUpdateSub.unsubscribe();
    this.ngUnSubscribe.next();
  }

  wbsHasCompletePath(wbs: WbsItem): boolean {
    return this.findFirstCompletePath(wbs) !== undefined;
  }

  findFirstCompletePath(wbsStart: WbsItem): WbsItem[] {
    const results: WbsItem[] = [];

    if (this.findFirstLower(wbsStart, results)) {
      results.reverse();
      return results;
    }

    return undefined;
  }

  private findFirstLower(wbs: WbsItem, results: WbsItem[]): boolean {
    const index = this._wbsTypes.indexOf(wbs.wbsType);
    // is this the bottom?
    if (index + 1 === this._wbsTypes.length) {
      results.push(wbs);
      return true;
    }

    const wbses = this._wbsTypes[index + 1].wbsItems.filter(w => w.parentWbsItem && w.parentWbsItem.id === wbs.id).sort(FieldUtils.compareCodeAndName);
    if (wbses.length === 0) 
      return false;

    for (let ix = 0; ix < wbses.length; ++ix) {
      const found = this.findFirstLower(wbses[ix], results);
      if (found) {
        results.push(wbs);
        return true;
      }
    }

    return false;
  }
}

