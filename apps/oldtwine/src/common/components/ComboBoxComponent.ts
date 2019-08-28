export { ComboBoxComponent } from "../../../../../libs/twine-libraries/src/lib/common/combobox/ComboBoxComponent";
/*
import { Component, Input, Output, AfterViewInit, AfterContentChecked, EventEmitter, HostListener, OnChanges, SimpleChanges } from "@angular/core";
import { Key } from "wijmo/wijmo";
import { ComboHelper } from "./BaseComboComponent";

export class BaseComboComponent {
    hoverRow = "";
    keySuggestion: any;

    // Mouse hovers result rows
    onRowEnter(option: any) {
        if (this.hoverRow = option) {
            this.keySuggestion = option;
        }
    }

    onRowLeave(option: any) {
        this.hoverRow = "";
        this.keySuggestion = "";
    }

    bgColor(option: any) {
        const str = option;
        if (this.keySuggestion === str) {
            this.hoverRow = "white";
            return "#e2e2e7"
        }
        if (this.hoverRow === str) {
            this.keySuggestion = "white";
            return "#e2e2e7"
        }
    }
}

@Component({
    selector: "combo-box",
    templateUrl: "./ComboBoxComponent.html",
    styleUrls: [
        "./DropDownList.css",
        "./ComboBoxComponent.css"
    ],
    host: {
        // Need these for positioning
        "(document:wheel)": "onWheel($event)",
        "(body:scroll)": "onScroll($event)"
    }
})
export class ComboBoxComponent extends BaseComboComponent implements AfterViewInit, OnChanges, AfterContentChecked {
    @Input() icon: string;
    @Input() iconLeft: string;
    @Input() id: string;
    @Input() placeHolder: string;
    @Input() title: string;
    @Input() textAlign = "center";
    @Input() disabled: boolean;
    @Input() source: any;
    @Input() selectedValue: number;
    @Output() onSelected = new EventEmitter<any>();
    @Output() OnFocusEvent = new EventEmitter();
    @Input() userOption: boolean;
    @Input() textStyle: boolean = false;
    @Input() includeMagicLabel: boolean;
    @Input() alwaysShowLabel: boolean = true;
    @Input() label: string;
    @Input() magicLabelHack: string; // TODO: get rid of this when we are able to integrate the magic label directly into the combobox
    @Input() changeStyle: boolean = false;
    @Input() isIconItemList: boolean = false;
    @Input() isSelected: boolean = false;
    @Input() itemListWidth: string;
    @Output() onFocusVisible = new EventEmitter<any>();

    visible = false;
    selectedItem: any;
    selectedText: string;
    tabDown: boolean = false;

    constructor() {
        super();
    }

    ngAfterViewInit() {
        if (this.userOption) {
            this.divComboItems = Object.throwIfUndefined(document.getElementById(`${this.id}SuggestionsWithIcon`));
        }
        else {
            this.divComboItems = Object.throwIfUndefined(document.getElementById(`${this.id}Suggestions`));
        }
        this.divCombo = Object.throwIfUndefined(document.getElementById(`${this.id}`));
        this.positionSuggestions();

        this.updateMagicLabel();
    }

    ngAfterContentChecked() {
        this.loadSelectedText();

        // For those hidden beneath a tab
        if (this.divCombo && this.divComboItems.offsetTop === 0)
            this.positionSuggestions();
    }

    ngOnChanges(changes: SimpleChanges) {
        // Set selected whenever the value is greater or equal to zero, and reset otherwise
        const change = changes.selectedValue;
        if (change && this.source) {
            let item: any;

            if (change.currentValue >= 0) {
                const selectItems = this.source.filter(type => type.id === change.currentValue);
                if (selectItems.length > 0) {
                    item = selectItems[0];
                }
            }
            // Don't send event for change of bound property
            this.doSelect(item, false);
        }
    }

    private loadSelectedText() {
        if (this.source && Array.isArray(this.source) && this.source.firstOrDefault) {
            let item = this.source.firstOrDefault(i => i.id == this.selectedValue);
            if (item) {
                this.selectedText = item.name;
            }
        }
    }


    get showMagicLabel(): boolean {
        return this.alwaysShowLabel ? true : this.selectedValue > 0;
    }

    onSelect(item: any) {
        this.doSelect(item, true);
    }

    private doSelect(item: any, sendEvent: boolean) {
        this.selectedItem = item;

        if (item) {
            this.selectedText = item.name;
            this.selectedValue = item.id;
        }

        this.visible = false;
        this.tabDown = false;
        this.hoverRow = "";
        this.keySuggestion = "";

        this.updateMagicLabel();

        if (sendEvent)
            this.onSelected.emit(item);
    }

    private updateMagicLabel() {
        if (this.magicLabelHack) {
            let labelElement = document.getElementById(this.magicLabelHack);
            if (labelElement)
                labelElement.innerHTML = this.showMagicLabel ? this.label : "&nbsp;";
        }
    }

    onClick() {
        if (!this.disabled)
            this.visible = !this.visible;

        if (this.visible)
            this.tabDown = true;
        this.OnFocusEvent.emit();
        this.onFocusVisible.emit(this.id);
    }

    onWheel(event: WheelEvent) {
        this.positionSuggestions();
    }

    onScroll(event) {
        this.positionSuggestions();
    }

    private divCombo: HTMLElement;
    private divComboItems: HTMLElement;

    @HostListener("document:click", ["$event"])
    private onDocClick(event: MouseEvent) {
        if (this.visible) {
            const r0 = this.divCombo.getBoundingClientRect();
            const r1 = this.divComboItems.getBoundingClientRect();
            this.keySuggestion = "white";

            if (event.clientX > r1.right || event.clientX < r1.left || event.clientY > r1.bottom || event.clientY < r0.top)
                this.visible = false;
        }
    }

    private positionSuggestions() {
        if (this.isIconItemList) {
            this.divComboItems.style.width = this.itemListWidth;
        } else if (this.userOption && !this.isIconItemList) {
            // For German Cost Library Admin; changes must sync w/ dropdown-userList.width
            this.divComboItems.style.width = "230px";
        } else {
            this.divComboItems.style.width = this.divCombo.offsetWidth + "px";
        }
        if (!this.isIconItemList) {
            this.divComboItems.style.top = (this.divCombo.offsetTop + this.divCombo.offsetHeight) + "px";
        }
    }

    // Scrolling
    private readonly maxScrollHeight = 5;
    private scrollHeight = this.maxScrollHeight;
    private topIndex = -1;
    private keyIndex = -1;

    onKeyDown(event: KeyboardEvent) {
        if (this.keySuggestion != null) {
            this.keyIndex = this.source.indexOf(this.keySuggestion);
        }

        // Hitting Enter on a combobox should open the dropdown if it is closed and close the dropdown if it is open.
        if (event.keyCode === Key.Enter && this.keyIndex === -1) {
            this.onClick();
            this.tabDown = true;
            return;
        }
        if ((event.keyCode === Key.Space || event.keyCode === Key.Enter || event.keyCode === Key.Down) &&
            this.tabDown === false &&
            this.visible === false) {
            this.onClick();
            this.tabDown = true;
            event.preventDefault();                                                                                                         
            return;
        } else {
            if (this.visible && this.tabDown) {
                this.onItemKeyDown(event);
            }
        }
    }

    onItemKeyDown(event: KeyboardEvent) {
        switch (event.keyCode) {
            case Key.Down:
                if (this.source.length > 0 && this.keyIndex < this.source.length - 1) {
                    this.keySuggestion = this.source[++this.keyIndex];

                    if (this.keyIndex === this.topIndex + this.scrollHeight) {
                        this.topIndex++;
                        // Don't call scrollIntoView() since it may scroll the whole page:
                        // https://stackoverflow.com/questions/11039885/scrollintoview-causing-the-whole-page-to-move
                        // Or just use bootstrap's drop down
                        // Element to scroll must be div
                        const target = this.divComboItems.getElementsByTagName("DIV")[this.keyIndex] as HTMLElement;
                        ComboHelper.scrollIfNeeded(target, this.divComboItems);
                    }
                }
                // Prevent parent from scrolling
                event.preventDefault();
                break;
            case Key.Up:
                if (this.source.length > 0 && this.keyIndex > 0) {
                    this.keySuggestion = this.source[--this.keyIndex];

                    if (this.keyIndex < this.topIndex) {
                        this.topIndex--;
                        const target = this.divComboItems.getElementsByTagName("DIV")[this.keyIndex] as HTMLElement;
                        ComboHelper.scrollIfNeeded(target, this.divComboItems);
                    }
                }
                event.preventDefault();
                break;
            case Key.Enter:
                if (this.keyIndex > -1)
                    this.onSelect(this.source[this.keyIndex]);
                break;
            case Key.Space:
                if (this.keyIndex > -1) {
                    this.onSelect(this.source[this.keyIndex]);
                }
                if (this.keyIndex === -1) {
                    this.visible = false;
                    this.tabDown = false;
                }
                event.preventDefault();
                break;
            case Key.Escape:
                this.visible = false;
                this.tabDown = false;
                break;
            case Key.Tab:
                this.visible = false;
                this.tabDown = false;
                break;
        }
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.keyCode === Key.Tab) {
            this.divCombo.focus();
            return;
        }
    }

    onFocusOut(event) {
        if (this.hoverRow)
            return;
        this.tabDown = false;
        this.visible = false;
        this.keySuggestion = "";
        this.keyIndex = -1;
    }

    onFocusMethod(event) {
        if (this.OnFocusEvent) {
            this.OnFocusEvent.emit();
        }
    }

    get fontWeight() {
        return navigator && navigator.userAgent && navigator.userAgent.indexOf("Firefox") === -1 ? 400 : 300;
    }
}
*/
