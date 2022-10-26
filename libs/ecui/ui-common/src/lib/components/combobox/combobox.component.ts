import { Component, Input, Output, AfterViewInit, AfterContentChecked, EventEmitter, HostListener, OnChanges, SimpleChanges, ChangeDetectorRef } from "@angular/core";
import { KeyboardEventKey } from '../common/keyboard';
import { ComboHelper } from "./base-combo.component";

export class BaseComboComponent {
    hoverRow = "";
    keySuggestion: any;
    public visible = false;
    public focused = false;

    // Error fields
    public isError = false;
    public errorArgs: object | string[];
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

    public get hasError() { return this.isError }

    /*
    get borderBottom() {
        if (this.hasError)
            return "3px solid #E72B2D";
        return this.focused ? "3px solid #009AD9" : "3px solid white";
    }
    */

    //this is for the selections in the dropdown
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
    // tslint:disable-next-line: component-selector
    selector: "combo-box",
    templateUrl: "./combobox.component.html",
    styleUrls: [
        "./dropdown-list.css",
        "./combobox.component.css"
    ],
    host: {
        // Need these for positioning
        "(document:wheel)": "onWheel($event)",
        "(body:scroll)": "onScroll($event)"
    }
})
export class ComboBoxComponent extends BaseComboComponent implements AfterViewInit, OnChanges, AfterContentChecked {
    @Input() isSvgIcon = false;
    @Input() icon: string;
    @Input() iconLeft: string;
    @Input() id: string;
    @Input() placeHolder: string;
    @Input() title: string;
    @Input() textAlign: string;
    @Input() disabled: boolean;
    @Input() source: any;
    @Input() selectedValue: string;
    // tslint:disable-next-line: no-output-on-prefix
    @Output() onSelected = new EventEmitter<any>();
    @Output() OnFocusEvent = new EventEmitter();
    @Input() userOption: boolean;
    @Input() textStyle = false;
    @Input() includeMagicLabel: boolean;
    @Input() alwaysShowLabel = true;
    @Input() label: string;
    @Input() magicLabelHack: string; // TODO: get rid of this when we are able to integrate the magic label directly into the combobox
    @Input() changeStyle = false;
    @Input() isIconItemList = false;
    @Input() isSelected = false;
    @Input() itemListWidth: string;
    @Input() isErrorchangeStyle = false;
    @Input() isCssNoBorder = false;
    @Input() cssBorderBottom: string;
    @Input() required = false;
    @Input() setArrowDropdownIconColor: string

    // tslint:disable-next-line: no-output-on-prefix
    @Output() onFocusVisible = new EventEmitter<any>();
    @Output() OnFocusOutEvent = new EventEmitter();
    @Output() OnValidateSelectedValue = new EventEmitter<any>();

    divCombo: HTMLElement;
    divComboItems: HTMLElement;

    //visible property declared in base component
    // public visible = false;
    public selectedItem: any;
    public selectedText: string;
    public tabDown = false;

    // Scrolling
    private readonly maxScrollHeight = 5;
    public scrollHeight = this.maxScrollHeight;
    public topIndex = -1;
    public keyIndex = -1;


    constructor(private changeDetectionRef: ChangeDetectorRef) {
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
        //this.setBorderBottom();
        this.changeDetectionRef.detectChanges();

        // For those hidden beneath a tab
        if (this.divCombo && this.divComboItems.offsetTop === 0)
            this.positionSuggestions();
    }

    ngOnChanges(changes: SimpleChanges) {
        // Set selected whenever the value is greater or equal to zero, and reset otherwise
        const change = changes.selectedValue;
        if (change && this.source) {
            let item: any;

            if (change.currentValue !== undefined) {
                const selectItems = this.source.filter(type => type.id === change.currentValue);
                if (selectItems.length > 0) {
                    item = selectItems[0];
                }
            }
            // Don't send event for change of bound property
            this.doSelect(item, false);
        }
    }

    public loadSelectedText() {
        if (this.source && Array.isArray(this.source) && this.source.firstOrDefault) {
            const item = this.source.firstOrDefault(i => i.id === this.selectedValue);
            if (item) {
                this.selectedText = item.name;
            }
        }
    }

    /*
    setBorderBottom(): void {
        if (!(this.cssBorderBottom && !this.focused)) {
            this.cssBorderBottom = this.borderBottom;
        } else {
            this.cssBorderBottom = 'white';
        }
    }
    get getBorderBottom(): string {
        return this.cssBorderBottom;
    }
    */

    get showMagicLabel(): boolean {
        return this.alwaysShowLabel ? true : !!this.selectedValue;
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
        if (this.selectedText !== undefined) {
            return this.isError = false;
        }
    }

    private updateMagicLabel() {
        if (this.magicLabelHack) {
            const labelElement = document.getElementById(this.magicLabelHack);
            if (labelElement)
                labelElement.innerHTML = this.showMagicLabel ? this.label : "&nbsp;";
        }
    }

    onClick() {
        this.focused = true;

        if (this.disabled)
            return;

        if (!this.disabled) {
            this.visible = !this.visible;
        }
        if (this.visible)
            this.tabDown = true;

        this.OnFocusEvent.emit();
        this.onFocusVisible.emit(this.id);

        if (this.focused) {
            this.isError = false;
        }

        if (this.selectedText !== undefined) {
            return this.isError = false;
        }
    }

    onWheel(event: WheelEvent) {
        this.positionSuggestions();
    }

    onScroll(event) {
        this.positionSuggestions();
    }

    @HostListener("document:click", ["$event"])
    private onDocClick(event: MouseEvent) {
        if (this.visible) {
            const r0 = this.divCombo?.getBoundingClientRect();
            const r1 = this.divComboItems?.getBoundingClientRect();
            if (r0 !== undefined && r0 !== null && r1 !== undefined && r1 !== null) {
                this.keySuggestion = "white";

                if (event.clientX > r1.right || event.clientX < r1.left || event.clientY > r1.bottom || event.clientY < r0.top)
                    this.visible = false;
            }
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
        // if (!this.isIconItemList) {
        //     this.divComboItems.style.top = (this.divCombo.offsetTop + this.divCombo.offsetHeight) + "px";
        // }
    }

    onKeyDown(event: KeyboardEvent) {
        if (this.keySuggestion != undefined) {
            this.keyIndex = this.source.indexOf(this.keySuggestion);
        }

        // Hitting Enter on a combobox should open the dropdown if it is closed and close the dropdown if it is open.
        if ((event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter) && this.keyIndex === -1) {
            this.onClick();
            this.tabDown = true;
            return;
        }
        if (this.hasError) {
            event.preventDefault();
            event.stopPropagation();
            this.focused = true;
        }
        if ((event.key === KeyboardEventKey.Space || event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.ArrowDown) &&
            this.tabDown === false && this.visible === false) {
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
        switch (event.key) {
            case "ArrowDown":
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
            case "ArrowUp":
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
            case KeyboardEventKey.Enter:
                if (this.keyIndex > -1)
                    this.onSelect(this.source[this.keyIndex]);
                break;
            case KeyboardEventKey.Space:
                if (this.keyIndex > -1) {
                    this.onSelect(this.source[this.keyIndex]);
                }
                if (this.keyIndex === -1) {
                    this.visible = false;
                    this.tabDown = false;
                }
                event.preventDefault();
                break;
            case KeyboardEventKey.Escape:
                this.visible = false;
                this.tabDown = false;
                break;
            case KeyboardEventKey.Tab:
                this.visible = false;
                this.tabDown = false;
                this.focused = true;
                event.preventDefault();
                event.stopPropagation();
                this.validateSelectedValue();
                if (!this.hasError) {
                    if (this.OnFocusOutEvent) {
                        this.OnFocusOutEvent.emit();
                    }
                }
                break;
        }
    }

    onKeyUp(event: KeyboardEvent) {
        if (event.key === KeyboardEventKey.Tab) {
            if (this.divCombo) {
                this.divCombo.focus();
            }

            this.focused = true;
            if (this.focused) {
                this.isError = false;
            }
            return;
        }
    }

    onClickIcon() {
        document.getElementById(`${this.id}DivCombo`).focus();
    }

    onFocusOut(event: FocusEvent) {
        if (this.hoverRow)
            return;
        this.focused = false;
        this.tabDown = false;
        this.visible = false;
        this.keySuggestion = "";
        this.keyIndex = -1;
        this.validateSelectedValue();
        if (!this.hasError) {
            this.focused = false;
            if (this.OnFocusOutEvent) {
                this.OnFocusOutEvent.emit();
            }
        } else {
            if (this.divCombo) {
                this.divCombo.focus();
            }

            this.focused = true;
            event.preventDefault();
            event.stopPropagation();
        }
    }

    validateSelectedValue() {
        if (this.OnValidateSelectedValue) {
            this.OnValidateSelectedValue.emit(this);
        }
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
