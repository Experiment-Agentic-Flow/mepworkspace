import { TranslocoService } from '@ngneat/transloco';
import { PanelToolbarItem } from './panel-toolbar.component';

export enum PtbItemNames {
    estimateInfo = 'estimateInfo',
    estimateWbs = 'estimateWbs',
    groupSort = 'groupSort',
    filter = 'filter',
    takeoffCalculator = 'takeoffCalculator',
    changeHistory = 'changeHistory',
    alternate = 'alternate'
}

export class PanelToolbarHelper {
    items: PanelToolbarItem[] = [];

    constructor() {
        let item = new PanelToolbarItem();
        item.name = PtbItemNames.estimateInfo;
        item.caption = 'Estimate Info';
        item.icon = 'info';
        this.items.push(item);

        // Hide it later
        item = new PanelToolbarItem();
        item.name = PtbItemNames.estimateWbs;
        item.caption = 'Estimate WBS';
        item.icon = 'wbs_type';
        // item.disabled = this.selectedEstimateView == ViewInfoKeys.Takeoff;
        this.items.push(item);
        //item.visible = this.attributeFeatureEnabled;

        item = new PanelToolbarItem();
        item.name = PtbItemNames.groupSort;
        item.caption = 'Group / Sort';
        item.icon = 'common:grouping';
        item.isSvgIcon = true;
        this.items.push(item);

        item = new PanelToolbarItem();
        item.name = PtbItemNames.filter;
        item.caption = 'Filter';
        item.icon = 'filter';
        this.items.push(item);

        item = new PanelToolbarItem();
        item.name = PtbItemNames.takeoffCalculator;
        item.caption = 'Takeoff Calculator';
        // TODO: The template is a bit clunky to display .svg icons, so fix it
        item.icon = "common:takeoffcalculator";
        item.isSvgIcon = true;
        this.items.push(item);

        item = new PanelToolbarItem();
        item.name = PtbItemNames.changeHistory;
        item.caption = 'Change History';
        item.icon = 'activity';
        this.items.push(item);

        item = new PanelToolbarItem();
        item.name = PtbItemNames.alternate;
        item.caption = 'Alternate';
        item.icon = 'common:alternate';
        item.isSvgIcon = true;
        this.items.push(item);
    }

    changeView(isEstimateItemView: boolean, isTakeoffView: boolean) {
        this.panelToolbarItemFilter.disabled = ! (isEstimateItemView && ! isTakeoffView);
        this.panelToolbarItemGroupSort.disabled = ! (isEstimateItemView && ! isTakeoffView);
        this.panelToolbarItemTakeoffCalc.disabled = ! (isEstimateItemView && isTakeoffView);
    }

    updateItemTexts(prefix: string, translation: TranslocoService) {
        this.panelToolbarItemEstimateInfo.caption = translation.translate(prefix + PtbItemNames.estimateInfo + '.itemCaption');
        this.panelToolbarItemEstimateWbs.caption = translation.translate(prefix + PtbItemNames.estimateWbs + '.itemCaption');
        this.panelToolbarItemGroupSort.caption = translation.translate(prefix + PtbItemNames.groupSort + '.itemCaption');
        this.panelToolbarItemFilter.caption = translation.translate(prefix + PtbItemNames.filter + '.itemCaption');
        this.panelToolbarItemTakeoffCalc.caption = translation.translate(prefix + PtbItemNames.takeoffCalculator + '.itemCaption');
        this.panelToolbarItemChangeHistory.caption = translation.translate(prefix + PtbItemNames.changeHistory + '.itemCaption');
        this.panelToolbarItemAlternate.caption = translation.translate(prefix + PtbItemNames.alternate + '.itemCaption');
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
}