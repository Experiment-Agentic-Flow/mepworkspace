import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-single-option-list',
  templateUrl: './single-option-list.component.html',
  styleUrls: ['./single-option-list.component.scss']
})
export class SingleOptionListComponent implements OnInit {
  @Input() label: string;
  @Input() objects: [];
  @Input() properties: string[];
  selectedProperty: string[];
  selectedIndex: undefined;

  constructor() {}

  ngOnInit() {}

  isSelected(i): boolean {
    return i === this.selectedIndex ? true : false;
  }

  onSelect(property, i): void {
    this.selectedIndex = this.selectedIndex === i ? undefined : i;
    this.selectedProperty = property;
  }
}
