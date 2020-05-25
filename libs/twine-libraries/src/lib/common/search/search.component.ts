import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'search',
  templateUrl: './search.component.html',
  styleUrls: [ './search.component.css' ]
})
export class SearchComponent {
  @Input() id: string;
  @Input() style: { [key: string]: string };
  @Input() maxLength: number;
  @Input() placeholder: string = '';
  @Input() iconFontSize: string;
  @Input() iconColor: string;
  @Input() rightIconColor: string;

  @Output() searching = new EventEmitter<string>();
  @Output() searchCleared = new EventEmitter();

  private _input = "";
  get input(){ return this._input; }
  set input(value: string) {
    if (value.length > 0)
        value = value.trim();
    if (value.length === 0) {
        this.clearSearch();
        return;
    }

    this._input = value;
    this.searching.emit(this._input);
  }

  clearSearch() {
    this._input = "";
    this.searchCleared.emit();
  }

  clearAndFocus() {
    this.clearSearch();
    // Input has focus when clicking clear, so give time for focusout to finish
    setTimeout(() => {
        const elem = document.getElementById(`${this.id}-value-input`) as HTMLInputElement;
        if (elem) elem.focus()
    }, 250);
  }
}