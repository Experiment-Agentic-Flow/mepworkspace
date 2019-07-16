import { UiCommand } from "../UiCommand"
import { CommandRouter } from "../services/CommandRouter"
import { DomSharedStylesHost } from "@angular/platform-browser/src/dom/shared_styles_host";

export class EsRibbonCommandTypes {
    static get Button() { return "button"; }
    static get Dropdown() { return "dropdown"; }
    static get ColorPicker() { return "color_picker"; }
}

export abstract class BaseRibbonCommand extends UiCommand {
    constructor(
        name: string,    // ID
        commandRouter: CommandRouter,
        init?: Partial<BaseRibbonCommand>) {

        super(name, null, commandRouter);
        Object.assign(this, init);
    }

    abstract get type(): string;

    tooltip: string = "";
    toolTipIsNomenclatureKey = false;

    caption: string = "";
    captionIsNomenclatureKey = false;
    
    icon: string;
    iconIsMaterial: boolean;
}

export class RibbonButtonCommand extends BaseRibbonCommand {

    constructor(name: string, commandRouter: CommandRouter, init?: Partial<RibbonButtonCommand>) {
        super(name, commandRouter, init);
    }

    get type(): string { return EsRibbonCommandTypes.Button; }

    labelBelowCaption: boolean;
}

// Might want to support a "checkable" button, that can displayed in either a normal state or a checked state.
// An example in Google Sheets is the Bold and Italic buttons.  My thinking is that thisk kind of button will concern 
// itself with querying the checked state of the command, while regular buttons would not.
// The template could display differently by testing "item.checkable && item.checked"  
// This might be overkill though.  Could just go with all commands being potentially checkable.
// I'm just think it would be a waste to be querying for the 'checked' state for buttons that never will be 'checked'.
export class RibbonCheckableButtonCommand extends BaseRibbonCommand {

    constructor(name: string, commandRouter: CommandRouter, init?: Partial<RibbonCheckableButtonCommand>) {
        super(name, commandRouter, init);
    }

    get type(): string { return "checkablebutton"; }

    public get checkable(): boolean {
        return true;
    }
}

export class RibbonDropDownCommand extends BaseRibbonCommand {

    // TODO: Can this be typed?  Interface?
    // Vertical text items or horizontal icons
    items: any[];
    useHorizontalIcons = false;
    width: string;
    selectedIndex = -1;

    inMore = false;

    constructor(name: string, commandRouter: CommandRouter, init?: Partial<RibbonDropDownCommand>) {
        super(name, commandRouter, init);
        Object.assign(this, init);
    }

    get selectedItem(): any {
        return this.items[this.selectedIndex];
    }

    set selectedItem(value: any) {
        this.selectedIndex = this.items.indexOf[value];
    }

    get icon(): string {
        if (this.selectedItem && this.useHorizontalIcons) {
            return this.selectedItem.icon;
        }

        return "";
    }

    get iconIsMaterial(): boolean {
        if (this.selectedItem && this.useHorizontalIcons) {
            return this.selectedItem.iconIsMaterial;
        }

        return false;
    }

    get type(): string { return EsRibbonCommandTypes.Dropdown; }
}

export class MenuGroup {
    constructor(public name: string,    // Unique
        caption?: string
    ) {
        if (caption) {
            this.caption = caption;
        }
    }

    caption: string;
    items: BaseRibbonCommand[];

    // For layout only
    width: number;
    clipped: boolean;
}

export class RibbonMenuCommand extends BaseRibbonCommand {
    selected: boolean;
    // Child items, broken into groups (border-right (or use vertical separator)), includes buttons, dropdown (text and icon). Need nomenclature and tool tip
    groups: Array<MenuGroup> = [];

    constructor(name: string, commandRouter: CommandRouter, init?: Partial<RibbonMenuCommand>) {
        super(name, commandRouter, init);
    }

    get type(): string { return "menu"; }

    addGroupByName(name: string, caption?: string): MenuGroup {
        const group = new MenuGroup(`${this.name}-${name}`, caption);
        this.groups.push(group);
        return group;
    }

    protected static constSelected = "selected";
}

export class RibbonColorPickerCommand extends BaseRibbonCommand {
    icon: string;   // Material icon

    // name is either color_text or color_fill
    constructor(name: string, commandRouter: CommandRouter, init?: Partial<RibbonColorPickerCommand>) {
        super(name, commandRouter, init);
    }

    get type(): string { return EsRibbonCommandTypes.ColorPicker; }

    // TODO: FIX! This was referenced by the template but not found.
    // Figure out if this is still needed and what it should do.
    // Should it go further down the inheritance chain?
    // Referenced in ribboncolor.component.html
    get items(): object[] {
        return [];
    }
}
