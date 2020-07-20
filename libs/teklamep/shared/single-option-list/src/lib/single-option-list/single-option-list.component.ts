import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-single-option-list',
  templateUrl: './single-option-list.component.html',
  styleUrls: ['./single-option-list.component.scss']
})
export class SingleOptionListComponent implements OnInit {
  label = 'Label';
  systemObjects: object[] = [
    { a: 'Condensation pressure 1', b: 'Condensation pressure 2' },
    { a: 'Condensation pressure 2', b: 'First' },
    { a: 'Awesome system', b: 'Second' },
    { a: 'First', b: 'Second' }
  ];
  systemProperties: string[] = ['a', 'b'];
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
    console.log(this.systemObjects.length);
  }
}
