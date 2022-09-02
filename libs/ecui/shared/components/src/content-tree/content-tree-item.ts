export enum ContentTreeState {
    Basic = 0,
    Checkbox = 1
}

export class ContentTreeItem {
    constructor(public id: string, public text: string) {
      this.isChecked = false;
    }

    state: ContentTreeState = ContentTreeState.Checkbox;
    useCheckbox = true; // false for radio button; both are for Checkbox only
    children: ContentTreeItem[] = [];
    parent: ContentTreeItem;
    isExpanded = false;
    // undefined to support tri-state checkbox
    isChecked: boolean | undefined;
    level = 0;
    paddingWidth = '0';

    addChild(child: ContentTreeItem) {
        child.parent = this;
        this.children.push(child);
        child.level = this.level + 1;
        child.paddingWidth = `${child.level * 32}px`;
    }

    checkBoxClicked(checked: boolean, changed: {id: string, checked: boolean}[]) {
        // Add me to the list
        changed.push({id: this.id, checked: checked});

        // Turn off sibling w/ radio button
        if (this.parent && this.state === ContentTreeState.Checkbox && !this.useCheckbox) {
            const checked = this.parent.children.firstOrDefault(child => child.isChecked === true && child.id !== this.id);
            if (checked) {
                checked.checkBoxClicked(false, changed);
            }
        }

        this.isChecked = checked;
        this.children.forEach(child => {
            // Change my children
            child.checkBoxClicked(checked, changed);
        });
        // And parent if any
        if (this.parent) {
            this.parent.childChecked(changed);
        }
    }

    checkChecked(): boolean | undefined {
        let check = 0;
        let clear = 0;
        this.children.forEach(child => {
            if (child.isChecked === true) {
                check++;
            } else if (child.isChecked === false) {
                clear++;
            }
        });

        if (check === this.children.length) {
            return true;
        } else if (clear === this.children.length) {
            return false;
        } else {
            return undefined;
        }
    }

    private childChecked(changed: {id: string, checked: boolean}[]) {
        this.isChecked = this.checkChecked();
        if (this.isChecked === true) {
            if (!changed.any(af => af.id === this.id)) {
                changed.push({id: this.id, checked: this.isChecked});
            }
        } else if (this.isChecked === false) {
            if (!changed.any(af => af.id === this.id)) {
                changed.push({id: this.id, checked: this.isChecked});
            }
        } 
        // Don't count intermediate since backend cares about true/false only

        if (this.parent) {
            this.parent.childChecked(changed);
        }
    }
}