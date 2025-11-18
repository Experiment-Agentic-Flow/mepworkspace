// TODO: Move to common if shared w/ others
import { Component, Input, Output, EventEmitter, SimpleChanges, ViewChild, OnChanges } from "@angular/core";
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChipItem, BaseChipConfig, ChipSelectionLogic, ChipSelection, ChipComponent } from "../chip/chip.component";
import { ChipPanelService } from "./chip-panel-service";
import { ExpandoRowComponent } from "../expando-row/expando-row.component";
import { NgIf, NgFor } from "@angular/common";
import { SecondaryButtonComponent } from "../buttons/secondary-button/secondary-button.component";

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
    ],
    imports: [NgIf, ExpandoRowComponent, SecondaryButtonComponent, NgFor, ChipComponent]
})
export class ChipPanelComponent implements OnChanges{

    @ViewChild(ExpandoRowComponent, { static: true }) expando: ExpandoRowComponent;

    // TODO: Clean up unneedded stuff in future
    @Input() id: string;
    @Input() config: BaseChipConfig;
    @Input() panelTitle: string;
    // Multiple rows or single
    @Input() set multiple(value: boolean) { this.chipSelector.multiple = value; }

    // Items to display
    @Input() itemsSource: {id: string, name: string}[];

    @Input() addButtonTitle = "";
    @Input() isVisible = true;
    @Input() hasError = false;

    @Output() onSelect = new EventEmitter<ChipSelection>();
    @Output() onBeginAdd = new EventEmitter();
    @Output() onEndAdd = new EventEmitter();

    private chipSelector = new ChipSelectionLogic();
    private _isAdding = false;
    get isAdding() {
        return this._isAdding;
    }

    constructor(private panelService: ChipPanelService) {
        this.panelService.chipAdded.subscribe(
            (data: {panelId: string, vm: any}) => {
                if (data.panelId === this.id && !this.items.any(i => i.text === data.vm.name)) {
                    this.addChipNoNameCheck(data.vm);
                }
            }
        );

        this.panelService.doneAdding.subscribe(
            (panelId: string) => {
                if (panelId === this.id) {
                    this.doneAdding();
                }
            }
        );

        this.panelService.chipRemoved.subscribe(
            (data: {panelId: string, dataId: string}) => {
                if (data.panelId === this.id) {
                    const itemId = `${this.id}-${data.dataId}`;
                    const item = this.items.firstOrDefault(i => i.id === itemId);
                    if (item) {
                        this.items.remove(item);
                    }
                }
            }
        );

        this.panelService.chipRenamed.subscribe(
            (data: {panelId: string, dataId: string, newName: string}) => {
                if (data.panelId === this.id) {
                    const itemId = `${this.id}-${data.dataId}`;
                    const item = this.items.firstOrDefault(i => i.id === itemId);
                    if (item) {
                        item.text = data.newName;
                    }
                }
            }
        );
    }

    // TODO:  I think this would be better if it was handled as components.
    // Use a "ChipItemComponent" in the template.  You could then have a reference
    // to all of the ChipItemComponent children.  Seems like trying to manage adds
    // and deletes here is prone to errors and more complex than it needs to be.
    items: ChipItem[] = [];

    // Its first call is before ngOnInit's
    ngOnChanges(changes: SimpleChanges) {
        if (changes.itemsSource && changes.itemsSource.currentValue) {
            const alreadySelected = this.items.filter(chip => chip.isSelected);
            const initialPanelDisplay = changes.itemsSource.currentValue && ! changes.itemsSource.previousValue;

            this.items.clear();
            changes.itemsSource.currentValue.forEach(i => this.addChip(i, false));

            if (initialPanelDisplay) {
                // if we ever try to remember the state of the wbs chips for the user between invocations
                // of the a cost Libary items page, this is where we would restore that state.
                // For now, we set all to the selected state.
                this.items.forEach(item => item.select());
            } else {
                // reselect any chips that were already selected
                this.items.forEach(item => {
                    if (alreadySelected.find(already => already.id === item.id))
                        item.select()
                });

                // The Product team has decided that newly added WbsTypes chips should be turned on.
                // So, figure out which chips are newly added and set the selection on those.
                const before: ChipItem[] = changes.itemsSource.previousValue || [];
                const after: ChipItem[] = changes.itemsSource.currentValue || [];

                after.forEach(a => {
                    if ( ! before.firstOrDefault(b => b.id === a.id)) {
                        // ok, this is an added chip
                        const itemId = this.makeItemId(a.id);
                        const item = this.items.firstOrDefault(i => i.id === itemId);
                        if (item)
                            item.select();
                    }
                });
            }
        }
    }

    // Examples of Angular 7 D&D:
    // https://material.angular.io/cdk/drag-drop/examples
    // https://grokonez.com/frontend/angular/angular-7/angular-7-drag-and-drop-example-angular-material-cdk#Horizontal_List
    drop(event: CdkDragDrop<ChipItem[]>) {
        moveItemInArray(this.items, event.previousIndex, event.currentIndex);
        // TODO: Notification?
    }

    add() {
        this._isAdding = true;
        this.expando.isExpanded = true;
        this.onBeginAdd.emit();
    }

    // Close auto-complete when clicking outside
    doneAdding() {
        this._isAdding = false;
        this.onEndAdd.emit();
    }

    saveChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id === chipId);
        if (item) {
            console.log(`TODO: Save chip: ${chipId}, ${item.text}`);
        }
    }

    removeChip(chipId: string) {
        const item = this.items.firstOrDefault(i => i.id === chipId);
        if (item) {
            console.log(`TODO: Handle removed chip ${chipId}, incl. removing it from search provider`);
            this.items.remove(item);
        }
    }

    chipClicked(arg: [string, MouseEvent]) {
        const selection = this.chipSelector.chipClicked(arg[0], arg[1].shiftKey, this.items);
        this.onSelect.next(selection);
    }

    selectChips(selections: any[]) {
        selections.forEach(sel => {
            const selId = this.makeItemId(sel.id);
            const item = this.items.firstOrDefault(i => i.id === selId);
            if (item)
                item.select();
        });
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
        if (name.length === 0)
            return;

        // No duplicate
        if (!this.items.any(i => i.text === name))
            this.addChipNoNameCheck(value, update);
    }

    addChipNoNameCheck(value: any, update: boolean = true) {
        const item = this.config.createChipItem(this.makeItemId(Object.throwIfUndefined(value.id)), Object.throwIfUndefined(value.name));
        this.items.push(item);
        this._isAdding = false;
    }

    private makeItemId(id: string) {
        // TODO: Other policy
        return `${this.id}-${id}`;
    }

}
