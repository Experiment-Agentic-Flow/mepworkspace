import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-quick-search-popup',
  templateUrl: './quick-search-popup.component.html',
  styleUrl: './quick-search-popup.component.scss',
})
export class QuickSearchPopupComponent implements OnInit {
  @Input() searchString: string;

  ngOnInit(): void {
    console.log(this.searchString);
  }
}
