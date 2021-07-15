import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { getBrowserCultureLang } from '@ngneat/transloco';
@Component({
  selector: 'mep-toolbar-templates',
  templateUrl: './toolbar-templates.component.html',
  styleUrls: ['./toolbar-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolbarTemplatesComponent {
  @Output() toolbarItemClicked: EventEmitter<any> = new EventEmitter();

  browserLang = getBrowserCultureLang();

  onItemClicked = (key, action: MEPToolbarItem) => {
    this.toolbarItemClicked.emit(key);
    if(action.itemClicked) {
      action.itemClicked(action);
    }
  }

  onShowing(e) {
    //Do not remove, added so the tooltip text appears first time its hovered over
  }
}
