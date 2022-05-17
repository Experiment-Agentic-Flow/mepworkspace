import { TranslocoService } from '@ngneat/transloco';
import { ChangeMethod } from '@hcworkspace/ecui/ui-common';
import { FieldPath, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { Estimate } from '../../../data/Estimate';
import { EstimateItem } from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { WbsItemLike, WbsTypeLike } from '../../../data/WbsLike';
import {
    GetChooseBoxData,
    ChooseBoxData,
    ChooseBoxSelection,
    ChoiceSelected,
    ChooseBoxAccept
} from './../choose-box/choose-box.component';

// Helper to choose WBSes for estimate
export class WbsChooser {
    estimate: Estimate;
    constructor(private translation: TranslocoService, private estimateViewRecManager: EstimateViewRecManager) {}

    getChooseBoxData: GetChooseBoxData = (item: any, fieldName: string, value: any) => {
        const data = new ChooseBoxData();
        const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
        data.fieldName = fieldName;
        data.item = item;
    
        if (wbsFieldNameParts) {
          const wbsTypeCode = wbsFieldNameParts[1];
          const wbsTypes = this.estimate.wbsTypes.getAll();
    
          const wbsType = wbsTypes.find((wt) => wt.code === wbsTypeCode);
          const hierName = wbsType.wbsHierarchy.name;
          const hier = wbsType.wbsHierarchy.wbsTypes;
    
          const wbses = this.estimate.wbsItems.getAll();
    
          //get the item's bottom level wbs assignment, which could be the fake, unassigned wbsitem
          const bottomWbsType = hier.last();
          let bottomWbsItem = item.wbsItemsByCode[bottomWbsType.code] as WbsItemLike;
          if (!bottomWbsItem) {
            bottomWbsItem = wbses.find((w) => w.isUnassignedWbsItem && w.wbsTypeId === bottomWbsType.id);
          }
    
          data.title = `${this.translation.translate('estimates.estimate.chooseBox.choose')} ${hierName}`;
          data.listNames = [];
          data.placeholders = [];
          data.lists = [];
          data.data = [];
          data.selections = [];
          hier.forEach((h) => {
            data.listNames.push(h.name);
            data.placeholders.push('Select or search for ' + h.name);
          });
    
          if (bottomWbsItem) {
            let hierindex = hier.length - 1;
            let wbsItem = bottomWbsItem;
    
            while (hierindex >= 0) {
              let siblings: WbsItemLike[];
    
              if (hierindex > 0 && wbsItem.id && !wbsItem.isUnassignedWbsItem) {
                //filter list to siblings of the assigned wbs
                siblings = wbses
                  .filter((w) => w.parentWbsItemId === wbsItem.parentWbsItemId && this.wbsHasCompletePath(w, hier))
                  .sort(this.compareWbs);
    
                //prepend the fake, unassigned wbs item
                const unassignedWbsItem = hier[hierindex].unassignedWbsItem;
                if (unassignedWbsItem) {
                  siblings.unshift(unassignedWbsItem);
                }
              } else {
                //display all the wbs items of this wbs type
                //this already includes the fake, unassigned wbs item
                siblings = wbses
                  .filter(
                    (w) => w.wbsTypeId === hier[hierindex].id && (!w.id || w.isUnassignedWbsItem || this.wbsHasCompletePath(w, hier))
                  )
                  .sort(this.compareWbs);
              }
    
              //index of the selected item in the unfiltered list
              if (!wbsItem.id || wbsItem.isUnassignedWbsItem) {
                data.selections[hierindex] = 0;
              }
              else {
                data.selections[hierindex] = siblings.findIndex((w) => w.id === wbsItem.id);
              }
    
              //save these for later
              data.data[hierindex] = siblings;
    
              //display these strings in the lists
              const choices = [];
              siblings.forEach((w) => choices.push(w.code + ' ' + w.name));
              if (siblings.length > 0 && siblings[0].isUnassignedWbsItem) {
                choices[0] = this.unassignedText;
              }
              data.lists[hierindex] = choices;
    
              --hierindex;

              if (hierindex >= 0) {
                if (wbsItem.parentWbsItem) {
                  wbsItem = wbsItem.parentWbsItem;
                }
                else {
                  //unassigned wbs items in a hierarchy are not always connected
                  wbsItem = wbses.find(
                    w => w.wbsTypeId === hier[hierindex].id && (!w.id || w.isUnassignedWbsItem)
                  )
                }
              }
            }
          }
        }
        // Rich: Do we use choose-box for unit?
        // TODO: Uncomment if needed
        // else if (fieldName.toLowerCase().endsWith('unit')) {
        //   data.title = 'Choose Unit';
        //   data.placeholders = ['Select or search for a unit'];
        //   data.listNames = ['Unit'];
        //   let list = [];
        //   this.unitByCodeRepository.forEach(u => {
        //     list.push(u.unit);
        //     // if (u.abbreviations) {
        //     //   let abbrevs = u.abbreviations.split(',');
        //     //   abbrevs.forEach(a => list.push(a.trim()));
        //     // }
        //   });
    
        //   list.sort((a, b) => {
        //     // if (a.toLowerCase() > b.toLowerCase()) return 1;
        //     // if (a.toLowerCase() < b.toLowerCase()) return -1;
        //     // return 0;
        //     return FieldUtils.compareStrings(a, b);
        //   });
        //   data.lists = [list];
        //   data.data = [list.slice()];
    
        //   //index of the selected item in the unfiltered list
        //   data.selections = [];
        //   let index = list.findIndex(u => u == value);
        //   if (index >= 0)
        //     data.selections[0] = index;
        //   else
        //     data.selections[0] = undefined;
        // }
    
        return data;
    };
    
    chooseBoxSelection: ChooseBoxSelection = (choice: ChoiceSelected, data: ChooseBoxData) => {
        const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(data.fieldName);
        //do one or more lists need to be updated?
        if (wbsFieldNameParts) {
          //if no change (can't detect change here since selections has already been updated)
          //if (data.selections[choice.list] == choice.index)
          //  return;
    
          const wbsTypeCode = wbsFieldNameParts[1];
          const wbsTypes = this.estimate.wbsTypes.getAll();
    
          const wbsType = wbsTypes.find((wt) => wt.code === wbsTypeCode);
          //let hierName = wbsType.wbsHierarchy.name;
          const hier = wbsType.wbsHierarchy.wbsTypes;
    
          const wbses = this.estimate.wbsItems.getAll();
    
          //Get the selected wbs item
          let wbs = data.data[choice.list][choice.index] as WbsItemLike;
    
          //Go up from selected wbs item and select its parents.
          let hierindex = choice.list;
          while (hierindex >= 0) {
            let siblings: WbsItemLike[];
    
            if (wbs.isUnassignedWbsItem || hierindex === 0) {
              siblings = wbses
                .filter((w) => w.wbsTypeId === wbs.wbsTypeId && this.wbsHasCompletePath(w, hier))
                .sort(this.compareWbs);
            } else {
              siblings = wbses
                .filter((w) => w.parentWbsItemId === wbs.parentWbsItemId && this.wbsHasCompletePath(w, hier))
                .sort(this.compareWbs);
    
              //prepend the fake, unassigned wbs item
              const unassignedWbsItem = hier[hierindex].unassignedWbsItem;
              if (unassignedWbsItem) {
                siblings.unshift(unassignedWbsItem);
              }
            }
    
            data.data[hierindex] = siblings;
            data.selections[hierindex] = siblings.findIndex((w) => w.id === wbs.id);
    
            const choices: string[] = [];
            siblings.forEach((s) => choices.push(s.code + ' ' + s.name));
            if (siblings.length > 0 && siblings[0].isUnassignedWbsItem) {
              choices[0] = this.unassignedText;
            }
            data.lists[hierindex] = choices;
    
            --hierindex;
            if (hierindex >= 0) {
              if (wbs.isUnassignedWbsItem) {
                wbs = hier[hierindex].unassignedWbsItem;
              } else {
                wbs = wbs.parentWbsItem;
              }
            }
          }
    
          // TODO: UT here
          //Go down from selected wbs item and select unassigned or the first in each list (after unassigned)
          if (choice.list + 1 < hier.length) {
            //starting with the selected one
            hierindex = choice.list;
            wbs = data.data[hierindex][data.selections[hierindex]];
    
            ++hierindex;
    
            while (hierindex < hier.length) {
              let children: WbsItemLike[];
    
              if (wbs.isUnassignedWbsItem) {
                children = wbses
                  .filter((w) => w.wbsTypeId === hier[hierindex].id && this.wbsHasCompletePath(w, hier))
                  .sort(this.compareWbs);
              } else {
                children = wbses
                  .filter((w) => w.parentWbsItemId === wbs.id && this.wbsHasCompletePath(w, hier))
                  .sort(this.compareWbs);
    
                //prepend the fake, unassigned wbs item
                const unassignedWbsItem = hier[hierindex].unassignedWbsItem;
                if (unassignedWbsItem) {
                  children.unshift(unassignedWbsItem);
                }
              }
    
              data.data[hierindex] = children;
              if (wbs.isUnassignedWbsItem) {
                data.selections[hierindex] = 0;
              } else {
                data.selections[hierindex] = 1;
              }
    
              const choices: string[] = [];
              children.forEach((s) => choices.push(s.code + ' ' + s.name));
              if (children.length > 0 && children[0].isUnassignedWbsItem) {
                choices[0] = this.unassignedText;
              }
              data.lists[hierindex] = choices;
    
              ++hierindex;
              if (hierindex < hier.length) {
                if (wbs.isUnassignedWbsItem) {
                  wbs = children[0]; //the unassigned item
                } else {
                  wbs = children[1]; //first choice after unassigned
                }
              }
            }
          }
        }
        /* Units are handled by unit-editor
        else if (data.fieldName.toLowerCase().endsWith('unit')) {
          data.selections = [];
          data.selections[0] = choice.index;
        }*/
     };
    
    chooseBoxAccept: ChooseBoxAccept = (data: ChooseBoxData) => {
        const wbsFieldNameParts = EstimateItem.getAndSplitWbsItemFieldName(data.fieldName);
        const item = data.item as EstimateItem;
        let changed = false;
    
        //TODO: update the item with the field(s) value(s)
        if (wbsFieldNameParts) {
          const wbsTypeCode = wbsFieldNameParts[1];
          const wbsTypes = this.estimate.wbsTypes.getAll();
    
          const wbsType = wbsTypes.find((wt) => wt.code === wbsTypeCode);
          const hier = wbsType.wbsHierarchy.wbsTypes;
    
          const wbses = this.estimate.wbsItems.getAll();
    
          //get the item's current bottom level wbs assignment before the change
          const last = hier.length - 1;
          const bottomWbsType = hier[last];
          let bottomWbsItem = item.wbsItemsByCode[bottomWbsType.code];
          if (!bottomWbsItem) {
            const bottomWbsType = hier[last];
            bottomWbsItem = wbses.find((w) => w.isUnassignedWbsItem && w.wbsTypeId === bottomWbsType.id);
          }
    
          //get the bottom wbsitem to be assigned
          const newBottomWbsItem = data.data[last][data.selections[last]];
    
          //see if there was a change
          if (newBottomWbsItem.id !== bottomWbsItem.id) {
            changed = true;
            // makeObjectPath will change wbsItemsByCode.UniFormat_3#UniFormat.code/name to wbsItemsByCode.UniFormat_3#UniFormat
            // So back it up for later use
            //this.estimateViewRecManager.estimateDataAccess.wbsChangeCodeName = data.fieldName;
            const fieldName = FieldPath.makeObjectPath(EstimateItem.nameof("wbsItemsByCode"), newBottomWbsItem.wbsType.code);
            this.estimateViewRecManager.fieldWasChanged(item, fieldName, newBottomWbsItem, ChangeMethod.SelectFromList);
            // //In an estimate we must assign every level of a wbs hierarchy to the estimate item.
            // //This is just for runtime. In reality, only the assignment to the bottom level is saved to the back end.
            // let list = 0;
            // hier.forEach((h) => {
            //   item.wbsItemsByCode[h.code] = data.data[list][data.selections[list]];
            //   ++list;
            // });
          }
        }
        /* Units are handled by unit-editor
        else if (data.fieldName.toLowerCase().endsWith('unit')) {
          if (item[data.fieldName] != data.data[0][data.selections[0]]) {
            changed = true;
            item[data.fieldName] = data.data[0][data.selections[0]];
          }
        }*/
    
        // if (changed && this.estimateDataAccess) {
        //   this.estimateDataAccess.updateItem(item.typeId, item, '', {}, ChangeMethod.selectFromList);
        // }
    };

    wbsHasCompletePath(wbs: WbsItemLike, types: WbsTypeLike[]): boolean {
        return this.findFirstCompletePath(wbs, types) !== undefined;
    }
    
    findFirstCompletePath(wbsStart: WbsItemLike, types: WbsTypeLike[]): WbsItemLike[] {
        const results: WbsItemLike[] = [];
    
        if (this.findFirstLower(wbsStart, types, results)) {
          results.reverse();
          return results;
        }
    
        return undefined;
    }

    private findFirstLower(wbs: WbsItemLike, types: WbsTypeLike[], results: WbsItemLike[]): boolean {
        const index = types.indexOf(wbs.wbsType);
        // is this the bottom?
        if (index + 1 === types.length) {
          results.push(wbs);
          return true;
        }
    
        const wbses = types[index + 1].wbsItems
          .getAll()
          .filter((w) => w.parentWbsItemId === wbs.id)
          .sort(this.compareWbs);
        if (wbses.length === 0) {
          return false;
        }
    
        let value = false;
        for (let ix = 0; ix < wbses.length; ++ix) {
          const found = this.findFirstLower(wbses[ix], types, results);
          if (found) {
            results.push(wbs);
            value = true;
            break;
          }
        }
        return value;
    }

    compareWbs(a: WbsItemLike, b: WbsItemLike): number {
        let cmp = FieldUtils.compareStrings(a.code, b.code);
    
        if (cmp === 0) 
          cmp = FieldUtils.compareStrings(a.name, b.name);
    
        return cmp;
    }
    
    private get unassignedText(): string {
        let text = "(Unassigned)";
        if (this.translation) 
          text = this.translation.translate("spreadsheet.headerText.unassigned");
        return text;
    }
}