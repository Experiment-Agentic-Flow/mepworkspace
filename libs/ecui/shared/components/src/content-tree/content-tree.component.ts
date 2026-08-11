import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ContentTreeItem } from './content-tree-item';

// A basic content tree component based on Modus': https://modus.trimble.com/components/content-tree/
// Plus some features for EsCon
@Component({
  selector: 'twineworkspace-content-tree',
  templateUrl: './content-tree.component.html',
  styleUrls: ['./content-tree.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContentTreeComponent {
  @Input() item: ContentTreeItem;
  @Output() itemChecked = new EventEmitter<{ id: string; checked: boolean }[]>();

  checkBoxClicked() {
    const changed: { id: string; checked: boolean }[] = [];
    this.item.checkBoxClicked(!this.item.isChecked, changed);
    this.itemChecked.emit(changed);
  }

  onItemChecked(changed: { id: string; checked: boolean }[]) {
    this.itemChecked.emit(changed);
  }
}
