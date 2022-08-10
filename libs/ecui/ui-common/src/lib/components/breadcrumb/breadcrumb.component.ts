import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.css']
})
export class BreadcrumbComponent {
  // Possible paths:
  // Projects > $ProjectName > Estimates
  // Cost Libraries > $LibName > Edit Assembly
  // Tuples of [text, value]
  @Input() items: BreadcrumbItem[];
  // allow an optional override name for the root of the breadcrumbs
  @Input() item0TextOverride: string;
  @Output() itemClicked = new EventEmitter<any>();

  constructor(private router: Router) {}

  navigateTo(item: BreadcrumbItem) {
    const selectedIndex = this.items.indexOf(item);
    const itemsToBeRemoved: BreadcrumbItem[] = new Array();
    for (let i = selectedIndex + 1; i < this.items.length; i++) {
      itemsToBeRemoved.push(this.items[i]);
    }

    itemsToBeRemoved.forEach(element => {
      this.items.remove(element);
    });

    if (item.isClickItem) {
      this.itemClicked.emit(item.clickEventArg);
    } else if (item.isRouteItem) {
      this.router.navigate([item.route]);
    }
  }
}

export class BreadcrumbItem {
  constructor(public label: string, public route?: string, public clickEventArg?: any) {
  }

  get isClickItem(): boolean { return this.route === undefined && this.clickEventArg !== undefined; }
  get isRouteItem(): boolean { return typeof this.route === "string" && this.clickEventArg === undefined; }  

  static createClickItem(label: string, clickArg: any) {
    label = label.toLowerCase().split(' ').map((s) => s.charAt(0).toUpperCase() + s.substring(1)).join(' ');
    return new BreadcrumbItem(label, undefined, clickArg);
  }

  static createRouteItem(label: string, route: string) {
    return new BreadcrumbItem(label, route);
  }

  static createLabelItem(label: string) {
    //Lower remaining text
    label = label.toLowerCase().split(' ').map((s) => s.charAt(0).toUpperCase() + s.substring(1)).join(' ');
    return new BreadcrumbItem(label);
  }
}
