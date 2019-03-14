import { Directive, ElementRef, HostListener, Input } from "@angular/core";

export class KeyCombination {
    static parse(keys: string): KeyCombination[] {
        const parts = keys.split(",");
        const keyCombinations: KeyCombination[] = [];
        for (let i = 0; i < parts.length; i++) {
            keyCombinations.push(KeyCombination.parseCombo(parts[i]));
        }

        return keyCombinations;
    }

    private static parseCombo(keys: string): KeyCombination {
        const parts = keys.split("+");
        let key = "";
        let ctrl = false;
        let alt = false;
        let shift = false;

        for (let i = 0; i < parts.length; i++) {
            switch (parts[i]) {
                case "Alt":
                    alt = true;
                    break;
                case "Control":
                    ctrl = true;
                    break;
                case "Shift":
                    shift = true;
                    break;
                default:
                    key = parts[i];
                    break;
            }
        }

        return new KeyCombination(key, ctrl, alt, shift);
    }

    constructor(
        private readonly _key: string,
        private readonly _ctrl: boolean,
        private readonly _alt: boolean,
        private readonly _shift: boolean
    ) { }

    isMatch(event: KeyboardEvent): boolean {
        return event.key === this._key &&
            event.ctrlKey === this._ctrl &&
            event.altKey === this._alt &&
            event.shiftKey === this._shift;
    }
}

@Directive({
    selector: "[click-on-keys]"
})
export class ClickOnKeysDirective {
    private _keys: KeyCombination[];
    /**
     * The list of keys that, when pressed, should fire a click event.
     * The keys should be separated by a comma(,).
     *
     * Example:  click-on-keys="Enter, "
     * The above will fire a click when Enter or space is pressed.
     *
     * Example:  click-on-keys="Control+Enter"
     * The above will fire a click when Control and Enter are pressed together.
     */
    @Input("click-on-keys")
    set keys(value: string) {
        this._keys = KeyCombination.parse(value);
    }

    constructor(private _hostElement: ElementRef) { }

    @HostListener("keydown", ["$event"])
    onKeyDown(event: KeyboardEvent) {
        for (let i = 0; i < this._keys.length; i++) {
            console.log(this._keys[i]);
            if (this._keys[i].isMatch(event)) {
                this._hostElement.nativeElement.click();
                return;
            }
        }
    }
}

