import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-options-line',
  templateUrl: './sysque-options-line.component.html',
  styleUrls: ['./sysque-options-line.component.scss'],
})
export class SysqueOptionsLineComponent {
  expandedItem: any = null;
  @Input() title: any;
  @Input() content : any;
  @Output() expanded: boolean;
  @Output() enabled: boolean;
  @Output() itemToggled = new EventEmitter<any>();
  items: any[] = [];

  ngOnInit(): void {
    if(Array.isArray(this.title)){
        for(let i = 0; i < this.title.length; i++){
            this.items.push({title: this.title[i], content: this.content[i], expanded: false, enabled: false});
        }
    }
    else{
        this.items.push({title: this.title, content: this.content, expanded: false, enabled: false});
    }
  }

  toggleItem(item: any): void {
    if (!item.enabled) {
        this.expandedItem.expanded = false;
        return;
    }

    if (this.expandedItem) {
      this.expandedItem.expanded = false;
    }

    if (this.expandedItem === item) {
      this.expandedItem = null;
    } else {
      item.expanded = true;
      this.expandedItem = item;
    }

    this.itemToggled.emit(item);
  }
}
