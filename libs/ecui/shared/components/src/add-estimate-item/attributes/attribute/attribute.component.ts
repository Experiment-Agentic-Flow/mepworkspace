import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { WbsAttribute } from '../models/wbs-attribute';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { ChangeType, FieldPath, FieldUtils, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchy, WbsType, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export class Breadcrumb {
  text: string;
  wbsItem: WbsItem;
  level: number;
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'wbs-attribute',
  templateUrl: './attribute.component.html',
  styleUrls: ['./attribute.component.css']
})
export class AttributeComponent implements OnInit, OnDestroy {
  @ViewChild('wbsAttributeDropdown') wbsAttributeDropdown: ElementRef;

  @Input() attribute: WbsAttribute;
  @Input() allWbsItems: WbsItem[];
  @Output() removeAttributeEvent = new EventEmitter<string>();
  @Output() expandAttributeEvent = new EventEmitter<string>();
  @Output() collapseAttributeEvent = new EventEmitter();

  private _selectedTakeoffItem: AddEstimateTakeoffItem[] = [];
  
  @Input() isTextFieldFocus : boolean = false;
  @Input("selectedTakeoffItems") set set_selectedTakeoffItems(items: AddEstimateTakeoffItem[]) {
    this.setSelectedTakeoffItems(items);
  }  

  codeAndNameText(code: string, name: string): string {
    if ( ! code)
      return name;

    if ( ! name)
      return code;

    return code + " " + name;
  }
    
  setSelectedTakeoffItems(items: AddEstimateTakeoffItem[]) {
    this._selectedTakeoffItem = [];
    if (items) {
      this._selectedTakeoffItem = items;
    } else {
      this._selectedTakeoffItem = undefined;
    }

    // This is replaced by above code for multi selection Takeoff item
    // if (this.takeoffItems && index >= 0 && index < this.takeoffItems.length) {
    //     this._selectedTakeoffItem = this.takeoffItems[index];
    // }
    // else {
    //     this._selectedTakeoffItem = undefined;
    // }

    this.reset();

    if (this._selectedTakeoffItem) {
      for (let ix = 0; ix < this._selectedTakeoffItem.length; ix++) {
        const bottomWbsType = this.attribute.wbsHierarchy.wbsTypes.last();
        let assignedWbsId: string;

        // If assembly become Takeoff item
        // TODO: cleanup wbses
        if (this._selectedTakeoffItem[ix].hasOwnProperty('wbses')) {
          this.convertWbsesToworkBreakDownIds(ix);
        }

        assignedWbsId = this._selectedTakeoffItem[ix].workBreakDownIds[bottomWbsType.code];

        if (assignedWbsId) {
          this.dropdownVisible = false;
          const assignedWbs = this.allWbsItems.find(w => w.id === assignedWbsId);
          if (assignedWbs) {
            let wbs = assignedWbs;
            // display the selected item's assigned bottom level wbs in the text input box
            this.filterText = this.codeAndNameText(wbs.code, wbs.name);
            let level = this.attribute.wbsHierarchy.wbsTypes.length;

            if (level > 1) {
              // if more than one level, load the bottom level list with siblings
              this.attribute.wbsItemsList = this.allWbsItems
                .filter(w => w.parentWbsItemId === wbs.parentWbsItemId && this.wbsHasCompletePath(w))
                .sort(FieldUtils.compareCodeAndName);
            }

            //rebuild the drilled path and breadcrumbs
            while (wbs && level) {
              --level;
              this.attribute.drilledWbsItems[level] = wbs;

              if (level < this.attribute.wbsHierarchy.wbsTypes.length - 1) {
                const breadcrumb = new Breadcrumb();
                breadcrumb.level = level;
                breadcrumb.wbsItem = wbs;
                breadcrumb.text = '';
                if (breadcrumb.level) 
                  breadcrumb.text += ' > ';
                  
                breadcrumb.text += this.codeAndNameText(wbs.code, wbs.name);
                this.breadcrumbs[level] = breadcrumb;
              }

              const parentId = wbs.parentWbsItemId;
              if (parentId) {
                wbs = this.allWbsItems.find(w => w.id === parentId);
              }
            }
          }
        } else {
          this.dropdownVisible = true;
        }
      }
    }

    //console.log("selected Takeoff item changed:", this._selectedTakeoffItem ? this._selectedTakeoffItem.description : "no item selected");
  }

  // This caused a circular dependency warning. Can't see why, so I used index of Takeoff item instead (above)
  // @Input()
  // set selectedTakeoffItem(item: AddEstimateTakeoffItem) {
  //     this._selectedTakeoffItem = item;
  //     console.log("selected Takeoff item changed", item);
  // }

  filterText = '';
  breadcrumbs: Breadcrumb[] = [];

  dropdownVisible = true;
  // get dropdownVisible() : boolean {
  //     return this.attribute.drilledWbsItems.length < this.attribute.wbsTypeHierarchy.length;
  // }

  constructor(
    private wbsLoadSave: WbsLoadSaveService
  ) {
    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
      if (update) {
        const patchName = update.patch.getReplacePatchItemByFieldName(FieldPath.nameof<WbsHierarchy>("name"));
        if (patchName)
          this.wbsTypeOrHierachyNamedChanged(update.wbsHierarchy.id, patchName.value);
    }
      });

    this.wbsLoadSave.wbsTypeUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
      if (update) {
        const patchName = update.patch.getReplacePatchItemByFieldName(FieldPath.nameof<WbsType>("name"));
        if (patchName)
          this.wbsTypeOrHierachyNamedChanged(update.wbsType.id, patchName.value);
      }
      });

    this.wbsLoadSave.wbsItemUpdated$.pipe(takeUntilDestroyed()).subscribe(update => {
      if (update) {
        this.wbsItemUpdated(update);
    }
    });
  }
  
  wbsItemUpdated(update: {wbsItem: WbsItem, patch: JsonPatch}) {
    if (this.attribute.wbsHierarchy.id === update.wbsItem.wbsType.wbsHierarchy.id) {
      const wbsItem = this.attribute.wbsItemsList.firstOrDefault(wi => wi.id === update.wbsItem.id);
      if (wbsItem) {
        const patchName = update.patch.getReplacePatchItemByFieldName(FieldPath.nameof<WbsType>("name"));
        const patchCode = update.patch.getReplacePatchItemByFieldName(FieldPath.nameof<WbsType>("code"));

        update.patch.items.forEach(patchItem => FieldUtils.applyJsonPatch(wbsItem, patchItem));

        if (patchName || patchCode)
          this.wbsItemNameOrCodeChanged(wbsItem);
        }
      }
    }    

  wbsTypeOrHierachyNamedChanged(wbsTypeId: string, newWbsName: string) {
    let wbsTypeOrHierarchy: {id: string, name: string};
    if (this.attribute.wbsHierarchy.id === wbsTypeId)
      wbsTypeOrHierarchy = this.attribute.wbsHierarchy;
    else
      wbsTypeOrHierarchy = this.attribute.wbsHierarchy.wbsTypes.firstOrDefault(wt => wt.id === wbsTypeId);

    if (wbsTypeOrHierarchy) {
          wbsTypeOrHierarchy.name = newWbsName;
      }
    }

  wbsItemNameOrCodeChanged(wbsItem: WbsItem) {
              this.breadcrumbs.forEach(breadcrumb => {
                  breadcrumb.text = '';
                  if (breadcrumb.level) 
                    breadcrumb.text += ' > ';
                    
                  breadcrumb.text += this.codeAndNameText(breadcrumb.wbsItem.code, breadcrumb.wbsItem.name);
              });
            }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  get title(): string {
    let title = this.attribute.wbsHierarchy.name;

    //display the assigned wbs
    if (!this.attribute.expanded && this.attribute.drilledWbsItems.length === this.attribute.wbsHierarchy.wbsTypes.length) {
      title += ': ';
      if (this.attribute.wbsHierarchy.wbsTypes.length > 1) 
        title += '> ';

      title += this.codeAndNameText(this.attribute.drilledWbsItems.last().code, this.attribute.drilledWbsItems.last().name);
    }

    return title;
  }

  clickTitle() {
    this.attribute.expanded = !this.attribute.expanded;
    if (this.attribute.expanded) {
      //in case parent needs to know
      this.expandAttributeEvent.emit(this.attribute.wbsHierarchy.id);

      window.setTimeout(() => {
        //scroll it to the top of the container
        const container = document.getElementById('attribute-container');
        if (container) {
          const att = document.getElementById('attribute' + this.attribute.wbsHierarchy.id);
          if (att) {
            const top = att.offsetTop;
            container.scrollTop = top;
          }
        }
      }, 100);
    } else {
      this.collapseAttributeEvent.emit();
    }
  }

  removeAttribute(event: MouseEvent) {
    this.removeAttributeEvent.emit(this.attribute.wbsHierarchy.id);
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  keyUpTrashcan(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.removeAttribute(undefined);
    }
  }

  keyUpAttribute(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.attribute.expanded = !this.attribute.expanded;
      if (this.attribute.expanded) {
        window.setTimeout(() => {
          const filterTextInput = document.getElementById(this.attribute.wbsHierarchy.name + 'FilterText');
          if (filterTextInput && filterTextInput.focus) 
            filterTextInput.focus();
        }, 5);
      }
    }
  }

  keyUpDropdownExpandCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.dropdownVisible = !this.dropdownVisible;
    }
  }

  onKeyUpTextEdit(event: KeyboardEvent) {
    if (event && event.key === KeyboardEventKey.ArrowDown) {
      this.keyDownWbsList(event, -1);
      this.dropdownVisible = true;
    } else if (
      event &&
      (event.key === KeyboardEventKey.ArrowUp ||
        event.key === KeyboardEventKey.Tab ||
        event.key === KeyboardEventKey.Shift)
    ) {
      //trap these and don't do anything
    } else {
      this.dropdownVisible = true;
      this.doFilterList(this.filterText);
    }
  }

  doFilterList(searchText: string) {
    searchText = FieldUtils.toLocaleLowerCase(searchText);
    const indexOfType = Math.min(this.attribute.drilledWbsItems.length, this.attribute.wbsHierarchy.wbsTypes.length - 1);
    const wbsType = this.attribute.wbsHierarchy.wbsTypes[indexOfType];
    let indexOfParent = this.attribute.drilledWbsItems.length ? this.attribute.drilledWbsItems.length - 1 : -1;
    if (indexOfParent === this.attribute.wbsHierarchy.wbsTypes.length - 1)
      indexOfParent = this.attribute.wbsHierarchy.wbsTypes.length - 2;
    const parentWbs = indexOfParent >= 0 ? this.attribute.drilledWbsItems[indexOfParent] : null;

    this.attribute.wbsItemsList = this.allWbsItems
      .filter(
        w =>
          w.wbsType.id === wbsType.id &&
          (!parentWbs || w.parentWbsItemId === parentWbs.id) &&
          this.wbsHasCompletePath(w) &&
          (!searchText ||
            FieldUtils.toLocaleLowerCase(w.code).includes(searchText) ||
            FieldUtils.toLocaleLowerCase(w.name).includes(searchText) ||
            FieldUtils.toLocaleLowerCase(this.codeAndNameText(w.code, w.name)).includes(searchText))
      )
      .sort(FieldUtils.compareCodeAndName);
  }

  keyDownBreadCrumb(event: KeyboardEvent, index: number) {
    if (event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) {
      this.clickBreadcrumb(index);
    }
  }

  clickBreadcrumb(index: number) {
    if (index < this.breadcrumbs.length) {
      // Clicking any breadcrumb is one way to begin to choose a different wbs,
      // so unassign this wbs from the selected Takeoff item until the user selects a bottom level wbs.
      if (this._selectedTakeoffItem) {
        for (let i = 0; i < this._selectedTakeoffItem.length; i++) {
          // If assembly become Takeoff item
          // TODO: cleanup wbses          
          if (this._selectedTakeoffItem[i].hasOwnProperty('wbses')) {
            this.convertWbsesToworkBreakDownIds(i);
          }

          // if (this._selectedTakeoffItem[i].workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
          //   delete this._selectedTakeoffItem[i].workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code];
          //   //console.log("unassign wbs", this.attribute.wbsTypeHierarchy.last().code);
            
          //   if( this._selectedTakeoffItem[i].isAssembly) {
          //     this._selectedTakeoffItem[i].assemblyMembersResolved.forEach( member =>{
          //       delete member.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] 
          //     })
          //   }

          // }
          // if (this._selectedTakeoffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
          //     this._selectedTakeoffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = undefined;
          //     //console.log("unassign wbs?", this.attribute.wbsTypeHierarchy.last().code);
          // }
        }
      }

      if (index === 0) {
        const topTypeId = this.attribute.wbsHierarchy.wbsTypes[0].id;
        this.attribute.wbsItemsList = this.allWbsItems
          .filter(w => topTypeId === w.wbsType.id && this.wbsHasCompletePath(w))
          .sort(FieldUtils.compareCodeAndName);

        this.filterText = '';
        this.breadcrumbs = [];
        this.attribute.drilledWbsItems = [];
        this.dropdownVisible = true;
      } else if (index < this.attribute.wbsHierarchy.wbsTypes.length) {
        const wbs = this.breadcrumbs[index - 1].wbsItem;
        this.attribute.wbsItemsList = this.allWbsItems
          .filter(w => w.parentWbsItemId === wbs.id && this.wbsHasCompletePath(w))
          .sort(FieldUtils.compareCodeAndName);

        this.filterText = '';
        this.breadcrumbs.splice(index);
        this.attribute.drilledWbsItems.splice(index);
        this.dropdownVisible = true;
      }
      setTimeout(() => {
        if (this.wbsAttributeDropdown && this.wbsAttributeDropdown.nativeElement) {
          this.wbsAttributeDropdown.nativeElement.focus();
        }
      }, 0);
    }
  }

  keyDownWbsList(event: KeyboardEvent, index: number) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.clickWbs(index);
    } else if (event.key === KeyboardEventKey.ArrowDown) {
      event.preventDefault();
      event.stopPropagation();
      const list = document.getElementById(this.attribute.wbsHierarchy.name + 'WbsList');
      if (list) {
        const items = list.children;

        if (index < items?.length - 1) {
          const next = items[index + 1] as HTMLElement;
          if (next) {
            next.focus();
          }
        }
      }
    } else if (event.key === KeyboardEventKey.ArrowUp) {
      if (index === 0) {
        window.setTimeout(() => {
          const filterTextInput = document.getElementById(this.attribute.wbsHierarchy.name + 'FilterText');
          if (filterTextInput && filterTextInput.focus) filterTextInput.focus();
        }, 200);
      } else if (index > 0) {
        event.preventDefault();
        event.stopPropagation();
        const list = document.getElementById(this.attribute.wbsHierarchy.name + 'WbsList');
        if (list) {
          const items = list.children;
          const prev = items[index - 1] as HTMLElement;
          if (prev) {
            prev.focus();
          }
        }
      }
    }
  }

  reset() {
    //reset
    this.attribute.drilledWbsItems = [];
    this.dropdownVisible = true;

    const topTypeId = this.attribute.wbsHierarchy.wbsTypes[0].id;
    this.attribute.wbsItemsList = this.allWbsItems
      .filter(w => topTypeId === w.wbsType.id && this.wbsHasCompletePath(w))
      .sort(FieldUtils.compareCodeAndName);

    this.filterText = '';
    this.breadcrumbs = [];
    setTimeout(() => {
      if (this.wbsAttributeDropdown && this.wbsAttributeDropdown.nativeElement && this._selectedTakeoffItem.length === 0) {
        this.wbsAttributeDropdown.nativeElement.focus();
      }
    }, 0);
  }

  clickWbs(index: number) {
    const filterTextInput = document.getElementById(this.attribute.wbsHierarchy.name + 'FilterText');
    if (filterTextInput && filterTextInput.focus) 
      filterTextInput.focus();

    if (index === 0) {
      //unassign this attribute from the selected Takeoff item
      if (this._selectedTakeoffItem) {
        for (let i = 0; i < this._selectedTakeoffItem.length; i++) {
          // If assembly become Takeoff item
          // TODO: cleanup wbses          
          if (this._selectedTakeoffItem[i].hasOwnProperty('wbses')) {
            this.convertWbsesToworkBreakDownIds(i);
          }

          const lowestLevelCode = this.attribute.wbsHierarchy.wbsTypes.last().code;
          if (this._selectedTakeoffItem[i].workBreakDownIds[lowestLevelCode]) {
            delete this._selectedTakeoffItem[i].workBreakDownIds[lowestLevelCode];
            //console.log("unassign wbs", this.attribute.wbsTypeHierarchy.last().code);
          }

          // if (this._selectedTakeoffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code]) {
          //     this._selectedTakeoffItem.workBreakDownIds[this.attribute.wbsTypeHierarchy.last().code] = undefined;
          //     //console.log("unassign wbs?", this.attribute.wbsTypeHierarchy.last().code);
          // }
        }
      }
      this.reset();

      return;
    }

    //now make index 0 based
    --index;

    //if we are already at the bottom level, reassign
    if (this.attribute.drilledWbsItems.length === this.attribute.wbsHierarchy.wbsTypes.length) {
      const wbs = this.attribute.wbsItemsList[index]; //the one they clicked
      this.attribute.drilledWbsItems[this.attribute.drilledWbsItems.length - 1] = wbs;

      this.filterText = this.codeAndNameText(wbs.code, wbs.name);
      this.attribute.expanded = false;

      // stopped displaying the bottom level breadcrumb
      // let breadcrumb = this.breadcrumbs.last();
      // breadcrumb.wbsItem = wbs;
      // breadcrumb.text = "";
      // if (this.breadcrumbs.length)
      //     breadcrumb.text += " > ";
      // breadcrumb.text += wbs.code + " " + wbs.name;

      //assign this different wbs to the selected Takeoff item
      if (this._selectedTakeoffItem) {
        for (let i = 0; i < this._selectedTakeoffItem.length; i++) {
          // If assembly become Takeoff item
          // TODO: cleanup wbses          
          if (this._selectedTakeoffItem[i].hasOwnProperty('wbses')) {
            this.convertWbsesToworkBreakDownIds(i);
          }

          this._selectedTakeoffItem[i].workBreakDownIds[this.attribute.wbsHierarchy.wbsTypes.last().code] = wbs.id;

          if( this._selectedTakeoffItem[i].isAssembly) {
            this._selectedTakeoffItem[i].assemblyMembersResolved.forEach( member =>{
              member.workBreakDownIds[this.attribute.wbsHierarchy.wbsTypes.last().code] = wbs.id;
            })
          }

          // console.log("reassign wbs", this.attribute.wbsHierarchy.wbsTypes.last().code, wbs.code + " " + wbs.name);
        }
      }
      //collapse again
      this.dropdownVisible = false;

      return;
    }

    if (index < this.attribute.wbsItemsList.length) {
      const wbs = this.attribute.wbsItemsList[index]; //the one they clicked
      this.attribute.drilledWbsItems.push(wbs);

      //if this is the bottom level
      if (this.attribute.drilledWbsItems.length === this.attribute.wbsHierarchy.wbsTypes.length) {
        this.dropdownVisible = false;
        this.filterText = this.codeAndNameText(wbs.code, wbs.name);
        this.attribute.expanded = false;

        // don't display the bottom level breadcrumb
        // let breadcrumb = new Breadcrumb();
        // breadcrumb.wbsItem = wbs;
        // breadcrumb.text = "";
        // if (this.breadcrumbs.length)
        //     breadcrumb.text += " > ";
        // breadcrumb.text += wbs.code + " " + wbs.name;
        // this.breadcrumbs.push(breadcrumb);

        //assign this wbs to the Takeoff item
        if (this._selectedTakeoffItem) {
          for (let i = 0; i < this._selectedTakeoffItem.length; i++) {
            // If assembly become Takeoff item
            // TODO: cleanup wbses
            if (this._selectedTakeoffItem[i].hasOwnProperty('wbses')) {
              this.convertWbsesToworkBreakDownIds(i);
            }

            this._selectedTakeoffItem[i].workBreakDownIds[this.attribute.wbsHierarchy.wbsTypes.last().code] = wbs.id;
            // MEPTW-3129 - Attribute wbs to the member
            if( this._selectedTakeoffItem[i].isAssembly) {
              this._selectedTakeoffItem[i].assemblyMembersResolved.forEach( member =>{
                member.workBreakDownIds[this.attribute.wbsHierarchy.wbsTypes.last().code] = wbs.id;
              })
            }

             // console.log(
            //   'assign wbs',
            //   this.attribute.wbsHierarchy.wbsTypes.last().code,
            //   wbs.code + ' ' + wbs.name,
            //   this._selectedTakeoffItem[i].workBreakDownIds
            // );
          }
        }
      } else {
        //drill down a level
        this.filterText = '';

        const breadcrumb = new Breadcrumb();
        breadcrumb.level = this.breadcrumbs.length;
        breadcrumb.wbsItem = wbs;
        breadcrumb.text = '';
        if (breadcrumb.level) 
          breadcrumb.text += ' > ';
        
        breadcrumb.text += this.codeAndNameText(wbs.code, wbs.name);
        this.breadcrumbs.push(breadcrumb);

        this.attribute.wbsItemsList = this.allWbsItems
          .filter(w => w.parentWbsItemId === wbs.id && this.wbsHasCompletePath(w))
          .sort(FieldUtils.compareCodeAndName);
      }
    }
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
    let wbsType = this.attribute.wbsHierarchy.wbsTypes.find(wt => wt.id === wbs.wbsType.id);
    const index = this.attribute.wbsHierarchy.wbsTypes.indexOf(wbsType);

    // is this the bottom?
    if (index === this.attribute.wbsHierarchy.wbsTypes.length - 1) {
      results.push(wbs);
      return true;
    }

    // find children
    wbsType = this.attribute.wbsHierarchy.wbsTypes[index + 1];
    const wbses = this.allWbsItems
      .filter(w => w.wbsType.id === wbsType.id && w.parentWbsItemId === wbs.id && this.wbsHasCompletePath(w))
      .sort(FieldUtils.compareCodeAndName);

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

  // Since Assembly has wbses property, this method will help us to convert the key 'wbses' to 'workBreakDownIds'
  convertWbsesToworkBreakDownIds(index: number) {
    // TODO: cleanup wbses    
    delete Object.assign(this._selectedTakeoffItem[index], {
      ['workBreakDownIds']: this._selectedTakeoffItem[index]['wbses']
    })['wbses'];
  }
}
