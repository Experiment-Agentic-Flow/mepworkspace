import { Component, Input } from '@angular/core';
import { ContentTreeItem } from './content-tree-item';

// A basic content tree component based on Modus': https://modus.trimble.com/components/content-tree/
@Component({
    selector: 'twineworkspace-content-tree',
    templateUrl: './content-tree.component.html',
    styleUrls: ['./content-tree.component.css']
})
export class ContentTreeComponent {
  @Input() item: ContentTreeItem;

  checkBoxClicked(item: ContentTreeItem) {
    item.isChecked = !item.isChecked;
  }
}