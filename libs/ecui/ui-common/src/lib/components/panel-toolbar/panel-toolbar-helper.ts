import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from '@ngneat/transloco';
import { PanelToolbarItem } from './panel-toolbar.component';

export class PanelToolbarHelper {
    constructor(public items: PanelToolbarItem[]) {
    }
/*
    changeView(isEstimateItemView: boolean, isTakeoffView: boolean) {
        this.panelToolbarItemFilter.disabled = ! (isEstimateItemView && ! isTakeoffView);
        this.panelToolbarItemGroupSort.disabled = ! (isEstimateItemView && ! isTakeoffView);
        this.panelToolbarItemTakeoffCalc.disabled = ! (isEstimateItemView && isTakeoffView);
    }
*/
    updateItemTexts(prefix: string, translation: TranslocoService) {
      this.items.forEach(pti => {
        let nameKey = pti.translateKey ? pti.translateKey : pti.name;
        let key = prefix + nameKey + '.itemCaption';
        let caption = translation.translate(key);
        if (caption != key)
          pti.caption = caption;
        else {
          // some keys have PascalCase, but translation file keys are always camelCase
          nameKey = FieldPath.downCaseIdentifierFirstCharacter(pti.name);
          key = prefix + nameKey + '.itemCaption';
          caption = translation.translate(key);
          if (caption === key)
            console.log("PanelToolbarHelper itemCaption - translation error");
        }

        nameKey = pti.translateKey ? pti.translateKey : pti.name;
        key = prefix + nameKey + '.panelTitle';
        let panelTitle = translation.translate(key);
        if (panelTitle != key)
          pti.panelTitle = panelTitle;
        else {
          // some keys have PascalCase, but translation file keys are always camelCase
          nameKey = FieldPath.downCaseIdentifierFirstCharacter(pti.name);
          key = prefix + nameKey + '.panelTitle';
          panelTitle = translation.translate(key);
          if (panelTitle != key)
            console.log("PanelToolbarHelper panelTitle - translation error");
        }

      });
    }

    selectItem(name: string) {
        const old = this.items.firstOrDefault((x) => x.selected);
        if (old && old.name !== name) {
          old.selected = false;
        }
        const item = this.items.firstOrDefault((x) => x.name === name);
        if (item) {
          item.selected = true;
          return true;
        }
        return false;
    }

    // look for the first item that is not disabled and "select" it 
    findAndEnableItem(): string {
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i] && !this.items[i].disabled) {
              this.items[i].selected = true;
              return this.items[i].name;
            }
        }
        return undefined;
    }

    //To deselect the selected toolbar item
    deselectSelected() {
        const item = this.items.firstOrDefault(it => it.selected);
        if (item) item.selected = false;
    }
/*
    get panelToolbarItemEstimateInfo(): PanelToolbarItem {
        return this.items[0];
    }
    get panelToolbarItemEstimateWbs(): PanelToolbarItem {
        return this.items[1];
    }
    get panelToolbarItemGroupSort(): PanelToolbarItem {
        return this.items[2];
    }
    get panelToolbarItemFilter(): PanelToolbarItem {
        return this.items[3];
    }
    get panelToolbarItemTakeoffCalc(): PanelToolbarItem {
        return this.items[4];
    }
    get panelToolbarItemChangeHistory(): PanelToolbarItem {
        return this.items[5];
    }
    get panelToolbarItemAlternate(): PanelToolbarItem {
        return this.items[6];
    }

    get activeTakeoffPanel(): boolean {
        return (
          this.panelToolbarItemTakeoffCalc.visible &&
          this.panelToolbarItemTakeoffCalc.selected &&
          !this.panelToolbarItemTakeoffCalc.disabled
        );
    }
    */
}