import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';
//import { StringPair } from "./StringPair"

@Component({
  selector: 'breadcrumb',
  templateUrl: './BreadcrumbComponent.html',
  styleUrls: ['./BreadcrumbComponent.css']
})
export class BreadcrumbComponent {
  // Possible paths:
  // Project > Folder1 > Folder2 > ...
  // Project > Estimates
  // Tuples of [text, value]
  @Input() items: [string, string][];
  // allow an optional override name for the root of the breadcrumbs, helps with i18n
  @Input() item0TextOverride: string;

  constructor(private router: Router) {}

  navigateTo(item: [string, string]) {
   this.router.navigate([item[1]]);
  }

  onTabKey(event: KeyboardEvent, item: [string, string]) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.navigateTo(item);
    }
  }
}
