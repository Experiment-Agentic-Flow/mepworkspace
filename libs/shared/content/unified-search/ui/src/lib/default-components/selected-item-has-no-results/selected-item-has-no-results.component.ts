import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-selected-item-has-no-results',
  templateUrl: './selected-item-has-no-results.component.html',
  styleUrls: ['./selected-item-has-no-results.component.scss'],
})
export class SelectedItemHasNoResultsComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() imagePath: string;

  constructor() {}

  ngOnInit() {}
}
