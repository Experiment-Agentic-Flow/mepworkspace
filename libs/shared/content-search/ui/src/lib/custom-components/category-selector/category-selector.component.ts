import { Component } from "@angular/core";

@Component({
  selector: 'mep-category-selector',
  templateUrl: './category-selector.component.html',
  styleUrls: ['./category-selector.component.scss']
})
export class CategorySelectorComponent {
  showChildren = false;

  constructor() {}

  toggleDropdown() {
    this.showChildren = !this.showChildren;
  }
}
