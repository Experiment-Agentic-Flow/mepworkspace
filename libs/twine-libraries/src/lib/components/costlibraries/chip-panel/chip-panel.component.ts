// TODO: Move to common if shared w/ others
import { Component, Input, Output, EventEmitter, SimpleChanges, ViewChild } from "@angular/core";
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Key } from "wijmo/wijmo";
import { ChipItem, BaseChipConfig, ChipSelectionLogic, ChipSelection } from "../chip/ChipComponent";
import { TextInputLogic } from "../../../common/textinput/TextInputLogic";
import { NameSearchProvider, SuggestionSelection, SearchProvider } from "../../../common/autoComplete/SearchProviders";
import { ExpandoRowComponent } from "../../../common/expando-row/expando-row.component";

// NOTE: ChipPanelComponent wasnt made generic (TName) for searchProvider because TestBed.createComponent can't create generic component!
// Seems like we should find some way to do this or an alternate solution.

/**
 * An expandable container for displaying a list of chips.
 * 
 * @remarks
 * Used in cost lib pages like https://projects.invisionapp.com/d/main#/console/16365116/339908939/preview
 */
@Component({
    selector: 'chip-panel',
    templateUrl: './chip-panel.component.html',
    styleUrls: [
        "./chip-panel.component.css"
    ]
})
export class ChipPanelComponent {

    @ViewChild(ExpandoRowComponent) expando: ExpandoRowComponent;

    // TODO: Clean up unneedded stuff in future
    @Input() id: string;
    @Input() config: BaseChipConfig;
    @Input() panelTitle: string;
    // Multiple rows or single
    @Input() set multiple(value: boolean) { this.chipSelector.multiple = value; }

    // any must have id and name props like children of EstimatingEntity
    // Items to display
    @Input() itemsSource: any[];
    // Items for auto-complete to search from; must be same type of above
    // May not need this and searchLogic if editor like auto-complete is done by caller
    @Input() itemsSearch: any[];

    @Input() maxLength: number;
    // TODO: Make more generic...
    //@Input() searchProvider: NameSearchProvider<EstimatingEntity>;
    @Input() searchLogic: TextInputLogic;
    @Input() addButtonTitle = "";
    // TODO: Other chip id policy for globally unique ones (WBS and cost center may have same id)

    // [chip id, menu id]
    @Output() onChipMenu = new EventEmitter<[string, string]>();
    // Fire name
    @Output() onAdd = new EventEmitter<string>();
    @Output() onSelect = new EventEmitter<ChipSelection>();
    @Output() onAdding = new EventEmitter<boolean>();

    @Input() set chipIdAdded(id: string){
        if (id){
            let item = this.itemsSource.firstOrDefault(it => it.id == id);
            if (item)
                this.addChipNoNameCheck(item);
        }
    }

    items: ChipItem[] = [];
    adding = false;
    hasMouse = false;

    isExpanded: boolean = false;

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemsSource && changes.itemsSource.currentValue) {
            this.items.clear();
            changes.itemsSource.currentValue.forEach(i => this.addChip(i, false));
            // Select all by default (or based on config?)
            this.items.forEach(item => item.select());
        }
    }

    // Examples of Angular 7 D&D:
    // https://material.angular.io/cdk/drag-drop/examples
    // https://grokonez.com/frontend/angular/angular-7/angular-7-drag-and-drop-example-angular-material-cdk#Horizontal_List
    drop(event: CdkDragDrop<ChipItem[]>) {
        moveItemInArray(this.items, event.previousIndex, event.currentIndex);
        // TODO: Notification?
    }

    // TODO: Seems like reacting to enter or space is pretty common.  Maybe make a directive to handle or make same as click?
    // [ED - 022719] Done. ClickOnEnterDirective and ClickOnSpaceDirective
    onAddBtnDown(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.add();
        }
    }

    onExpandBtnDown(event: KeyboardEvent) {
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            this.isExpanded = !this.isExpanded;
        }
    }

    add() {
        if (this.searchLogic)
            this.searchLogic.setInitialValue("");
        this.adding = true;
        this.expando.isExpanded = true;
        this.onAdding.emit(true);
    }

    // Close auto-complete when clicking outside
    doneAdding() {
        if (!this.hasMouse)
            this.adding = false;
    }

    saveChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id == chipId);
        if (item) {
            console.log(`TODO: Save chip: ${chipId}, ${item.text}`);
        }
    }

    removeChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id == chipId);
        if (item) {
            console.log(`TODO: Handle removed chip ${chipId}, incl. removing it from search provider`);
            this.items.remove(item);
        }
    }

    chipClicked(arg: [string, MouseEvent]) {
        let selection = this.chipSelector.chipClicked(arg[0], arg[1].shiftKey, this.items);
        this.onSelect.next(selection);
    }

    selectChips(selections: any[]) {
        selections.forEach(sel => {
            let selId = this.makeItemId(sel.id);
            let item = this.items.firstOrDefault(i => i.id === selId);
            if (item)
                item.select();
        });
    }

    onSearch(selected: SuggestionSelection) {
        if (selected.sender !== this.editorId)
            return;

        let name = selected.suggestion.getValue().name;
        if (!this.hasItem(name))
            this.onAdd.next(name);
    }

    // Assumptions: items=[a], itemsSearch=[a, b]
    // User enters:
    // a: No op
    // b: Add b to server and, if successful, to items
    // c: Action for b + add c to itemsSearch
    onSearchEntered(id: string) {
        if (id !== this.editorId || !this.searchLogic.hasValue)
            return;

        // TODO: Check update event just in case
        let name = this.searchLogic.value;
        if (this.hasItem(name))
            return;

        this.onAdd.next(name);
        this.adding = false;
    }

    // public for unit test, which will call updateMultiRow separately
    // TODO: value was EstimatingEntity, updated based on solution for "searchProvider".
    addChip(value: any, update: boolean = true) {
        if (!value)
            return;
        let name = value.name;
        if (!name)
            return;
        name = name.trim();
        if (name.length == 0)
            return;

        // No duplicate
        if (!this.hasItem(name))
            this.addChipNoNameCheck(value, update);
    }

    // TODO: value was EstimatingEntity, updated based on solution for "searchProvider".
    addChipNoNameCheck(value: any, update: boolean = true) {
        const item = this.config.createChipItem(this.makeItemId(Object.throwIfUndefined(value.id)), Object.throwIfUndefined(value.name));
        this.items.push(item);
        this.adding = false;
    }

    // Case sensitive
    hasItem(text: string) {
        return this.items.any(item => item.text === text);
    }

    private restoreItems() {
        this.items = this.items.concat(this.backup);
    }

    private makeItemId(dtoId: number) {
        // TODO: Other policy
        return `${this.id}-${dtoId}`;
    }

    private get editorId() { return this.id + "-editor"; }

    private backup: ChipItem[] = [];
    private chipSelector = new ChipSelectionLogic();
}
