/**
 * Represents a combination of keys that can be use match keyboard input.
 */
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