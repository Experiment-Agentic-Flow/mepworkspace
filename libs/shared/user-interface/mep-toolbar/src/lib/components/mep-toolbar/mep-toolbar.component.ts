import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Item } from 'devextreme/ui/toolbar';
import { MEPToolbarItem } from './models/toolbar-item';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './mep-toolbar.component.html',
  styleUrls: ['./mep-toolbar.component.scss'],
})
export class MepToolbarComponent implements OnInit {
  @Input() toolbarHeight: string;
  @Input() toolbarItems: Item[];
  @Output() actionItemClicked: EventEmitter<any> = new EventEmitter();
  activeItemId: string;
  activeActionPopupTarget: any;

  constructor() {}

  ngOnInit(): void {}

  onItemClicked = (key, action: MEPToolbarItem, actionElement?: any) => {
    if (this.activeItemId !== action.id) {
      this.activeItemId = action.id;

      if (action.showPopupOnClick) {
        this.activeActionPopupTarget = actionElement;
      }
    }

    if (action.itemClicked) {
      action.itemClicked(action);
    }

    this.actionItemClicked.emit(key);
  };

  onActionPopupHidden() {
    this.activeItemId = undefined;
    this.activeActionPopupTarget = undefined;
  }

  onActionPopupShowing(e) {
    // Workaround to remove all padding on the dxpopup that is declared locally but
    // rendered higher up in the DOM. Unable to sucessfully target the popup using elementAttr
    // and defining a theme. Needs further investigation for a better approach.
    e.component['_$content'][0].style.padding = e.component.content().style.padding = '0';
  }

  onShowing(e) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }
}
