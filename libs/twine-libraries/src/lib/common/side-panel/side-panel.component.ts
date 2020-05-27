import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Key } from '@grapecity/wijmo';

export const sidePanelConsts = {
  key: 'sidepanel'
};

@Component({
  selector: 'side-panel',
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.css']
})
export class SidePanelComponent {
  public key = sidePanelConsts.key;
  /**
   * The width of the panel.  Defaults to 360px;
   */
  @Input() width: number;
  @Input() focusOutHide: boolean = false;
  @Input() isDisabled: boolean = false;
  @Output() close = new EventEmitter();
  @Input() title: string;
  @Input() backgroundColor: string;
  @ViewChild('panel', { static: false }) panel: ElementRef;
  @Input() isFocusedClosedButton: boolean = true;
  // It is to open the slidepanel forcefully when focusout gets called for some events which is not tracked since the element is not visible(eg: Combobox dropdowm)
  @Input() isForceOpenPanel: boolean = false;
  @Output() UndoChangesForForceOpenSidePanel = new EventEmitter();

  defaultColor = "#FFF"
  /**
   * Whether or not the panel is visible.
   */
  isVisible: boolean = false;

  /**
   * Makes the panel visible.
   */
  show(delay: boolean = true): void {
    //console.log("show");
    this.isVisible = true;

    if (delay) {
      // 300 = 250ms (for show anim) + 50 (extra)
      setTimeout(() => {
        this.focusCloseButton();
      }, 0);
    } else {
      this.focusCloseButton();
    }
  }

  get backgroundColors() {
    return this.backgroundColor ? this.backgroundColor : this.defaultColor;
  }

  private focusCloseButton() {
    const elem = document.getElementById('closeButton');
    // Must check elem; or for strange reason, UT on build server may fail below test of CosttypeRowComponent.spec.ts
    // should not create cost category name with more than 35 characters
    if (elem && this.isFocusedClosedButton) {
      elem.focus();
    }
  }

  /**
   * Makes the panel not visible (hidden).
   */
  hide(): void {
    //console.log("hide");
    this.isVisible = false;
    this.close.emit();
  }

  onTabKeyClose(event: KeyboardEvent) {
    // Hm, Enter may close side panel prematurelly from TI
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.hide();
    }
  }

  onFocusOut(event: FocusEvent) {
    if (this.focusOutHide && this.isForceOpenPanel===false && (event.relatedTarget == null || (this.panel && !this.panel.nativeElement.contains(event.relatedTarget as HTMLElement)))) {
      this.hide();
    }
    else {
      if (this.UndoChangesForForceOpenSidePanel && this.isForceOpenPanel) {
        this.isForceOpenPanel = false;
        this.UndoChangesForForceOpenSidePanel.emit();
      }
    }
  }

  @HostListener('document:keyup', ['$event.keyCode'])
  onTabEsc(keyCode: number) {
    switch (keyCode) {
      case Key.Escape:
        this.hide();
    }
  }
}
