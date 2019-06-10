// TODO: Move to common if shared w/ others
import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { TextInputLogic } from "../../../common/textinput/TextInputLogic"

// Chip style guide: https://sites.google.com/trimble.com/twine-styleguide/components/chips?pli=1&authuser=1
export enum ChipTypes {
    Type1,  // Input
    Type2,  // Filter, can apply to others
    Type3   // Action, exclusive w/ Input
}

export class BaseChipConfig {
    readonly chipType: ChipTypes;
    readonly canFilter: boolean;
    // For Input only: True for WBS
    readonly isReadOnly: boolean;
    // For Action only
    readonly useBsDropdown;

    protected constructor(chipType: ChipTypes, isReadOnly: boolean, useBsDropdown: boolean, canFilter: boolean) {
        this.chipType = chipType;
        this.canFilter = canFilter;
        this.isReadOnly = isReadOnly;
        this.useBsDropdown = useBsDropdown;
    }

    createChipItem(id: string, text: string) {
        return new ChipItem(id, text, this);
    }
}

// TODO: Should rename these to better indicate their purpose.  
// Type1, Type2, etc aren't very helpful at identifying the options.

export class Type1ChipConfig extends BaseChipConfig {
    // Default; caller provides right one
    maxLength = 64;
    // TODO: Right button title

    constructor(isReadOnly: boolean, canFilter: boolean = false) {
        super(ChipTypes.Type1, isReadOnly, false, canFilter);
    }

    createChipItem(id: string, text: string) {
        return new Type1ChipItem(id, text, this);
    }
}

export class Type2ChipConfig extends BaseChipConfig {
    constructor() {
        super(ChipTypes.Type2, true, false, true);
    }
}

export class Type3ChipConfig extends BaseChipConfig {
    itemTextAlign = "left";
    menuWidth = "100%";
    // key/text tuple
    menuItems: [string, string][] = [];

    constructor(canFilter: boolean) {
        super(ChipTypes.Type3, true, true, canFilter);
    }
}

// Chip item for WBS (EstimateWbs?), cost center and the likes
export class ChipItem {
    static type1RightIcon = "common:chipremove";
    static type3RightIcon = "common:chipdown";
    static checkLeftIcon = "wizard:tickmark";

    // Inputs
    // Could be that of WBS if unique, or prefix w/ panel's
    readonly id: string;
    readonly config: BaseChipConfig;
    text: string;

    isSelected = false;
    width: number;
    showLeftIcon = false;
    // True for Type1
    showRightIcon = false;
    leftIcon: string;
    rightIcon: string;

    constructor(id: string, text: string, config: BaseChipConfig) {
        this.id = id;
        this.text = text;
        this.config = config;

        switch (this.config.chipType) {
            case ChipTypes.Type1:
                this.rightIcon = ChipItem.type1RightIcon;
                this.showRightIcon = true;
                break;
            case ChipTypes.Type3:
                this.rightIcon = ChipItem.type3RightIcon;
                break;
        }
    }

    select() {
        this.isSelected = true;
        if (!this.config.canFilter)
            return;

        this.leftIcon = ChipItem.checkLeftIcon;
        this.showLeftIcon = true;
    }

    deselect() {
        this.isSelected = false;
        if (this.config.canFilter)
            this.showLeftIcon = false;        
    }
}

export class Type1ChipItem extends ChipItem {
    readonly textInput = new TextInputLogic();

    constructor(id: string, text: string, config: BaseChipConfig) {
        super(id, text, config);
        //In future it may be required
        // this.textInput.validatorKey = () => this.validateNameKey();
        // this.textInput.validatorBlur = () => this.validateNameBlur();
        this.textInput.value = this.text;
    }

    validateNameBlur(): boolean {
        //return !this.textInput.hasError;
        if (!this.textInput.hasValue || this.textInput.value.trim() == "") {
            this.textInput.errorCode = "FieldDataError_FieldCannotBeEmpty";
            return false;
        }
        if (this.textInput.hasError)
            return false;

        return true;
    }

    validateNameKey(): boolean {
        if (this.textInput.value && this.textInput.value.trim() == "") {
            this.textInput.errorCode = "FieldDataError_FieldCannotBeEmpty";
            return false;
        }
        this.textInput.errorCode = "";
        return true;
    }
}

export class ChipSelection {
    addedToSelected: string[];  // the set of ids that became selected on a click
    addedToDeselected: string[];// the set of ids that became deselected on a click
    selected: string[];         // the set of ids that are currently selected after a click
    deselected: string[];       // the set of ids that are currently deselected after a click
}

// Unit tested by chip-panel
export class ChipSelectionLogic {
    multiple = false;

    //Click to select a a chip, and click again to deselect it; shift-click to select multiple. Doesn't support control-click.
    chipClicked(chipId: string, shiftKey: boolean, items: ChipItem[]): ChipSelection {
        let selection = new ChipSelection();

        if (!this.multiple) {
            const current = items.firstOrDefault(i => i.isSelected);
            if (current && current.id !== chipId) {
                current.deselect();
                selection.addedToDeselected = [current.id];
            }

            if (!current || current.id !== chipId) {
                let item = items.mustFind(i => i.id === chipId);
                item.select();
                selection.addedToSelected = [item.id];
            }
            return selection;
        }

        let item: ChipItem;
        if (!shiftKey) {
            item = items.mustFind(i => i.id === chipId);
            if (item.isSelected) {
                item.deselect();
                selection.addedToDeselected = [item.id];
            }
            else {
                item.select();
                selection.addedToSelected = [item.id];
            }

            selection.selected = [];
            selection.deselected = [];

            items.forEach(i => {
                if (i.isSelected)
                    selection.selected.push(i.id);
                else
                    selection.deselected.push(i.id);
            });

            return selection;
        }

        let first = -1;
        for (let i = 0; i < items.length; i++) {
            if (items[i].isSelected) {
                first = i;
                break;
            }
        }

        item = items.mustFind(i => i.id === chipId);
        if (first == -1) {
            item.select();
            selection.selected = [item.id];
        }
        else {
            let last = items.indexOf(item);
            if (first > last) {
                let tmp = first;
                first = last;
                last = tmp;
            }

            selection.selected = [];
            for (let i = first; i <= last; i++) {
                items[i].select();
                selection.selected.push(items[i].id);
            }
        }

        selection.selected = [];
        selection.deselected = [];

        items.forEach(i => { 
            if (i.isSelected) 
                selection.selected.push(i.id); 
            else
                 selection.deselected.push(i.id);
        });

        return selection;
    }
}

// Simple component for chip (WBS/cost center); caller must handle chip removal and update
@Component({
    selector: 'chip',
    templateUrl: './ChipComponent.html',
    styleUrls: [
        // Test requires relative path
        // "../../common/components/BaseDropdown.css",
        "./ChipComponent.css"
    ]
})
export class ChipComponent {
    @Input() item: ChipItem;
    @Input() maxWidth?: number;
    // Fire w/ id
    @Output() onSave = new EventEmitter<string>();
    @Output() onRemove = new EventEmitter<string>();
    // [chip id, event]
    @Output() onClick = new EventEmitter<[string, MouseEvent]>();
    // [chip id, menu id]
    @Output() onRemoveWhileEditing = new EventEmitter<string>();
    @Output() onMenuItem = new EventEmitter<[string, string]>();
    
    isEditing = false;

    // TODO: Global colors
    colors = {
        chipBackground: "#E2E2E7",
        chipFocus: "#3EB2E2",
        // Also for selected
        chipHover: "#009AD9",
        text: "#363545",
        rightBtn: "#6A6976"
    };

    get bgColor() {
        if (this.item.config.canFilter) {
            //Prefer focus to select
            if (this._hasFocus && !this.item.select)
                return this.colors.chipFocus;
            if (this.item.isSelected)
                return this.colors.chipHover;
            if (this.item.deselect)
                return this.colors.chipBackground;
        }
        return this.colors.chipBackground;
    }

    get textColor() {
        return this.item.config.canFilter && (this.item.isSelected || this._hasFocus && !this.item.select)? "white": this.colors.text;
    }

    get rightBtnColor() {
        if (this.item.config.canFilter && (this.item.isSelected || this._hasFocus))
            return "white";
        return (this._hasMouse || this._rbtnFocus) ? this.colors.chipHover : this.colors.rightBtn;
    }

    // Shortcuts
    ChipTypes = ChipTypes;
    get id() { return this.item.id; }
    get showLeftIcon() { return this.item.showLeftIcon; }
    get showRightIcon() { return this.item.showRightIcon; }
    get leftIcon() { return this.item.leftIcon; }
    get rightIcon() { return this.item.rightIcon; }
    get useBsDropdown() { return this.item.config.useBsDropdown; }

    ngAfterViewInit() {
        this.getWidth();
    }

    // Event handlers
    onMouseEnter() {
        this._hasMouse = true;
    }
    onMouseLeave() {
        this._hasMouse = false;
    }

    onFocus() {
        this._hasFocus = true;
    }
    onFocusOut() {
        this._hasFocus = false;
    }

    onRightBtnFocus() {
        this._rbtnFocus = true;
    }
    onRightBtnFocusOut() {
        this._rbtnFocus = false;
    }

    onRightBtnClick() {
        if (this.item.config.chipType === ChipTypes.Type1)
            this.remove();
    }

    onRightBtnKeyDown(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space)
            this.onRightBtnClick();
    }

    // Event type as "any" since we using both mouse and keyboard events to select chip
    chipClicked(event: any) {
        // Just fire event for parent to handle de/select
        // next is deprecated
        this.onClick.emit([this.item.id, event]);
    }

    edit() {
        if (this.item.config.chipType !== ChipTypes.Type1 && this.item.config.isReadOnly)
            return;

        this.isEditing = true;

        setTimeout(() => {
            const input = document.getElementById(this.item.id + "-editor") as HTMLInputElement;
            if (input)
                input.focus();
        }, 250);
    }

    remove() {
        this.onRemove.next(this.item.id);
    }

    applyChanges() {
            let t1 = this.item as Type1ChipItem;
            this.item.text = t1.textInput.value;        
        if(t1.textInput.value.length <=0 || t1.textInput.value.trim() == "")
        {
            this.onRemoveWhileEditing.next(this.item.id);
            this.isEditing = false;
        } 
        else if(t1.textInput.value.length > 0){
            // Don't fire for Enter since focus out will do it
            this.onSave.next(this.item.id);
            this.isEditing = false;
            setTimeout(() => this.getWidth(), 250);
        }        
    }

    menuItemClicked(mi: [string, string]) {
        this.onMenuItem.next([this.id, mi[0]]);
    }

    onMenuKeyUp(event: KeyboardEvent, mi: [string, string]) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space)
            this.menuItemClicked(mi);
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.chipClicked(event);
            if (!this.item.config.useBsDropdown)
                event.preventDefault();
            return;
        }
    }

    // Private stuff
    private getWidth() {
        let elem = document.getElementById(this.id) as HTMLElement;
        this.item.width = elem.getBoundingClientRect().width + 4; // margins
    }

    _hasMouse = false;
    _hasFocus = false;
    _rbtnFocus = false;
}
