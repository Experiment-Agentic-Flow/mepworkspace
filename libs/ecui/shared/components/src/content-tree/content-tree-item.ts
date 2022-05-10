export class ContentTreeItem {
    constructor(public id: string, public text: string) {}

    children: ContentTreeItem[] = [];
    isExpanded = false;
    isSelected = false;
    isChecked = false;
    level = 0;
    paddingWidth = '0';

    addChild(child: ContentTreeItem) {
        this.children.push(child);
        child.level = this.level + 1;
        child.paddingWidth = `${child.level * 24}px`;
    }
}