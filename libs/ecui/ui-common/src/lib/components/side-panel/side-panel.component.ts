import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef /*, HostListener*/,
  ChangeDetectionStrategy,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IconButtonComponent } from '../buttons/icon-button/icon-button.component';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';

export const sidePanelConsts = {
  key: 'sidepanel',
};

@Component({
  selector: 'side-panel',
  host: {
    '[class.pinUp]': 'pinUp',
    '[class.pinDown]': '!pinUp',
  },
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, IconButtonComponent, ClickOnEnterOrSpaceDirective],
})
export class SidePanelComponent {
  @ViewChild('panel') panel: ElementRef;

  /**
   * The width of the panel.  Defaults to 360px;
   */
  @Input() width: number;
  @Input() isDisabled = false;
  @Input() isOverflow = false;
  @Input() title: string;
  @Input() backgroundColor: string;
  @Input() isFocusedClosedButton = true;
  /**
   * Always pinned down to avoid hassles of keeping it open
   */
  pinUp = false;
  @Output() close = new EventEmitter();

  key = sidePanelConsts.key;
  defaultColor = '#FFF';
  /**
   * Whether or not the panel is visible.
   */
  isVisible = false;

  /**
   * Makes the panel visible.
   */
  show(delay: boolean = true): void {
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

  focusCloseButton() {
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
    this.isVisible = false;
    this.close.emit();
  }
}
