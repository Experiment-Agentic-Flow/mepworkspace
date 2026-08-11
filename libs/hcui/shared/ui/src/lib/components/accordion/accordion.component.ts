import { Component, ContentChild, Input, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-accordion',
  templateUrl: './accordion.component.html',
  styleUrls: ['./accordion.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccordionComponent implements OnInit {
  @Input() heading = '';
  @Input() storageKey: string = undefined;
  @ContentChild('sectionContents') sectionContents: TemplateRef<any>;

  items = [{}]; // Datasource with single 'dummy' item
  selectedItems = [];

  constructor() {}

  ngOnInit() {
    let expand = true;
    if (this.storageKey) {
      const flag = localStorage.getItem(this.storageKey);
      expand = flag !== 'collapse';
    }

    if (expand) {
      this.selectedItems = [this.items[0]];
    } else {
      this.selectedItems = [];
    }
  }

  onSelectionChanged(e) {
    if (this.storageKey) {
      let flag = 'expand';
      if (e.removedItems.length > 0) {
        flag = 'collapse';
      }
      localStorage.setItem(this.storageKey, flag);
    }
  }
}
