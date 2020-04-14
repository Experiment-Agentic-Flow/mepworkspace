import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnInit {
  @Input() displayProperty: string;
  @Input() items: any[];
  @Input() icon: string = 'folder' || 'list'

  constructor() {
  }

  ngOnInit() {
  }

  getIconClass() {
    switch(this.icon) {
      case 'list':
        return 'ticons-list';
      default:
        return 'ticons-image_outline';
    }
  }
}
