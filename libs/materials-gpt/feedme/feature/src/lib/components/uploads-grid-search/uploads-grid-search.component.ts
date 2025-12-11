import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DxTextBoxModule } from 'devextreme-angular';

@Component({
  selector: 'mep-uploads-grid-search',
  templateUrl: './uploads-grid-search.component.html',
  styleUrl: './uploads-grid-search.component.scss',
  standalone: true,
  imports: [CommonModule, DxTextBoxModule],
})
export class UploadsGridSearchComponent {
  @Input() searchText: string = '';
  @Output() searchTextChange = new EventEmitter<string>();
  private readonly MIN_SEARCH_LENGTH = 2;

  onSearchChange(event: { value: string; previousValue: string }): void {
    const searchText = event.value;
    const previousSearchText = event.previousValue;
    if (
      (searchText === '' && previousSearchText.length >= this.MIN_SEARCH_LENGTH) ||
      (!!searchText && searchText.length >= this.MIN_SEARCH_LENGTH)
    ) {
      this.searchTextChange.emit(searchText);
    }
  }
}
