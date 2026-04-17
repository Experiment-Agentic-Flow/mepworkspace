import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { getBrowserCultureLang } from '@jsverse/transloco';

@Component({
  selector: 'mep-toolbar-templates',
  templateUrl: './toolbar-templates.component.html',
  styleUrls: ['./toolbar-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ToolbarTemplatesComponent {
  constructor(private sanitizer: DomSanitizer) {}

  @Input() itemSelected = false;
  @Output() toolbarItemClicked: EventEmitter<any> = new EventEmitter();
  activeItemId;
  activeActionPopupTarget;
  browserLang = getBrowserCultureLang();

  onItemClicked = (key, action: MEPToolbarItem, actionElement?: any) => {
    if (this.activeItemId !== action.id) {
      this.activeItemId = action.id;

      if (action.showPopupOnClick) {
        this.activeActionPopupTarget = actionElement;
        action.isPopupVisible.set(true);
      }
    }

    if (action.itemClicked) {
      action.itemClicked(action);
    }

    this.toolbarItemClicked.emit(key);
  };

  onActionPopupHidden(action: MEPToolbarItem) {
    this.activeItemId = undefined;
    this.activeActionPopupTarget = undefined;
    action.isPopupVisible.set(false);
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

  resolveTooltipTarget(action: MEPToolbarItem, fallbackTarget: Element | string): Element | string {
    if (!action?.tooltipTargetSelector || typeof document === 'undefined') {
      return fallbackTarget;
    }

    return document.querySelector(action.tooltipTargetSelector) ?? fallbackTarget;
  }

  getSanitizedTooltipHtml(tooltipText?: string): string {
    return this.sanitizer.sanitize(SecurityContext.HTML, tooltipText ?? '');
  }
}
