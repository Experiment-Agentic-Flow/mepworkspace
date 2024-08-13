import { Component, EventEmitter, HostListener, Input, Output } from "@angular/core";
import { DeviceWidth } from "../../assets/constants/device-width.constants";

@Component({
  selector: 'mep-sort-button',
  templateUrl: './sort-button.component.html',
  styleUrl: './sort-button.component.scss',
})
export class SortButtonComponent {

  @Output() isAscending: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Input() checkForScreenSize = true;

  dropdownOpen = false;
  ascending = 'asc';
  descending = 'desc';
  activeBtn = this.ascending;
  ascendingText = 'Sort by: A to Z';
  descendingText = 'Sort by: Z to A';
  innerWidth: number;
  fullButtonSize = false;

  ngOnInit() {
    this.innerWidth = window.innerWidth;
    this.fullButtonSize = this.isFullButtonSize();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  handleValueChanges() {
    this.activeBtn = this.activeBtn === this.ascending ? this.descending : this.ascending;
    this.toggleDropdown();
    this.isAscending.emit(this.activeBtn === this.ascending);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = window.innerWidth;
    this.fullButtonSize = this.isFullButtonSize();
  }

  isFullButtonSize() {
    return this.checkForScreenSize && this.innerWidth > DeviceWidth.mobileMaxWidth;
  }
}
