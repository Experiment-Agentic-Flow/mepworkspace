import { ChangeDetectionStrategy, Component, ContentChild } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';

const COLUMN_CHOOSER_POPUP_SELECTORS = [
  '.dx-popup-wrapper.dx-datagrid-column-chooser-mode-drag',
  '.dx-overlay-wrapper.dx-popup-wrapper',
] as const;

const COLUMN_CHOOSER_CLOSE_ICON_SELECTORS = [
  '.dx-icon-close',
  '.dx-icon.dx-icon-close',
  '.dx-closebutton .dx-icon',
  '.dx-button-content .dx-icon',
] as const;

@Component({
  selector: 'fabui-dx-data-grid-wrapper',
  standalone: true,
  templateUrl: './dx-data-grid-wrapper.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FabuiDxDataGridWrapperComponent {
  @ContentChild(DxDataGridComponent) private dataGrid?: DxDataGridComponent;

  showColumnChooser(): void {
    if (!this.dataGrid?.instance) {
      return;
    }

    this.dataGrid.instance.showColumnChooser();
    setTimeout(() => this.addCloseButtonToColumnChooser(), 200);
  }

  hideColumnChooser(): void {
    this.dataGrid?.instance?.hideColumnChooser();
  }

  private addCloseButtonToColumnChooser(): void {
    const popup = this.queryFirst(document, COLUMN_CHOOSER_POPUP_SELECTORS);
    if (!popup) {
      return;
    }

    const closeIcon = this.queryFirst(popup, COLUMN_CHOOSER_CLOSE_ICON_SELECTORS) as HTMLElement | null;
    if (!closeIcon) {
      return;
    }

    closeIcon.className = 'modus-icons';
    closeIcon.textContent = 'close';
    closeIcon.style.fontSize = '20px';
    closeIcon.style.color = 'var(--modus-wc-color-base-content-secondary, #6a6e79)';
    closeIcon.style.display = 'inline-block';
    closeIcon.style.lineHeight = '1';
  }

  private queryFirst(root: Document | Element, selectors: readonly string[]): Element | null {
    for (const selector of selectors) {
      const match = root.querySelector(selector);
      if (match) {
        return match;
      }
    }

    return null;
  }
}
