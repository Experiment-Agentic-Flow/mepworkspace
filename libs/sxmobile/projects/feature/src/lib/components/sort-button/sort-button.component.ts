import { Component, EventEmitter, Output } from "@angular/core";

@Component({
  selector: 'mep-sort-button',
  templateUrl: './sort-button.component.html',
  styleUrl: './sort-button.component.scss',
})
export class SortButtonComponent {

  @Output() isAscending: EventEmitter<boolean> = new EventEmitter<boolean>();

  open = false;
  ascending = 'asc';
  descending = 'desc';
  activeBtn = this.ascending;
  ascendingText = 'Sort by: A to Z';
  descendingText = 'Sort by: Z to A';

  toggleDropdown() {
    this.open = !this.open;
  }

  handleValueChanges() {
    this.activeBtn = this.activeBtn === this.ascending ? this.descending : this.ascending;
    this.toggleDropdown();
    this.isAscending.emit(this.activeBtn === this.ascending);
  }
}
