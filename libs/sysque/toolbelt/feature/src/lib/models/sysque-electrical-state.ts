import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { SystemInfo } from "libs/sysque/toolbelt/data-access/src/lib/domain/system-info";
import { TabDescription } from "libs/sysque/toolbelt/data-access/src/lib/domain/tab-description";

export class SysqueElectricalState{
    systemList: SystemInfo[] = [];
    categoryList: TabDescription[] = [];
    fittingList: Item[] = [];
    selectedCategory: string = '';
    selectedSystem: string = '';
}