import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe } from '@jsverse/transloco';
import { DxContextMenuModule, DxPopupModule } from 'devextreme-angular';
import { ItemClickEvent } from 'devextreme/ui/context_menu';
import ScrollView from 'devextreme/ui/scroll_view';
import { ScalesService } from '../../../../services/scales.service';

@Component({
  selector: 'mep-drawings-page-toolbar-set-scale',
  imports: [DxContextMenuModule, DxPopupModule, IconButtonComponent, TranslocoPipe],
  template: `
    <mep-icon-button
      #iconButton
      [isDisabled]="isDisabled()"
      dataTestId="setScaleOnDrawingsMenuButton"
      dataProductId="setScaleOnDrawingsGridToolbarButton"
      [icon]="{ svgSrc: 'assets/estimation/images/icon-scale.svg' }"
      [tooltip]="{ text: 'drawingsFeature.newDrawingList.setScale' | transloco }"
    />

    <dx-context-menu
      [dataSource]="scalesMenuData()"
      width="auto"
      [target]="iconButton.buttonEl()"
      [position]="{ my: 'left top', at: 'left bottom', offset: '0 2' }"
      showEvent="click"
      (onItemClick)="setSelectedDrawingsScale($event)"
      (onItemRendered)="onScalesMenuItemRendered($event)"
    >
      <div *dxTemplate="let item of 'item'">
        <div class="menu-item" [style]="item.cssStyle">
          <span id="{{ item.id }}">{{ item.text }}</span>
        </div>
      </div>
    </dx-context-menu>

    <dx-popup
      id="cannotSetScaleDialog"
      [height]="'auto'"
      [width]="'400px'"
      [dragEnabled]="false"
      [shading]="true"
      [hideOnOutsideClick]="true"
      [showCloseButton]="true"
      [showTitle]="false"
      [visible]="warningDialogVisible()"
      (onHidden)="warningDialogVisible.set(false)"
    >
      <div *dxTemplate="let data of 'content'">
        <div id="dialogMessage" class="dialog-message">
          {{ 'drawingsFeature.newDrawingList.cannotSetScaleMultipleDrawings.message' | transloco }}
        </div>
        <div id="dialogButtons" class="dialog-buttons">
          <button class="theme-button-primary btn-primary" (click)="warningDialogVisible.set(false)">
            {{ 'drawingsFeature.newDrawingList.cannotSetScaleMultipleDrawings.OkButtonText' | transloco }}
          </button>
        </div>
      </div>
    </dx-popup>
  `,
  styleUrl: './drawings-page-toolbar.set-scale.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarSetScaleComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly scalesService = inject(ScalesService);

  private readonly selectedDigitalDrawings = computed(() => {
    const selectedIds = this.drawingsFacade.selectedDrawingIds();
    return this.drawingsFacade.allActiveDrawings().filter((x) => selectedIds.has(x.id) && (x.imagePath || x.pngPath));
  });

  readonly isDisabled = computed(() => {
    return this.selectedDigitalDrawings().length < 1;
  });

  readonly scalesMenuData = computed(() => {
    return this.scalesService.scales().map((scale) => {
      return { id: scale.id, text: scale.name, scale };
    });
  });

  readonly warningDialogVisible = signal(false);

  setSelectedDrawingsScale(e: ItemClickEvent) {
    const scale = (e.itemData as any).scale;
    if (!scale) {
      return;
    }

    const selectedDrawings = this.selectedDigitalDrawings();
    if (!selectedDrawings.length) {
      return;
    }

    const drawingContainsAnnotations = selectedDrawings.some((x) => x.hasAnnotations);
    if (drawingContainsAnnotations) {
      this.warningDialogVisible.set(true);
      return;
    }

    const filteredDrawingIds = selectedDrawings.map((f) => f.id);
    this.drawingsFacade.editMultipleDrawingsScale(filteredDrawingIds, scale);
  }

  onScalesMenuItemRendered(e) {
    //Ref: https://supportcenter.devexpress.com/ticket/details/t964992/contextmenu-unable-to-add-scrollbar-for-a-long-context-menu
    const el = e.itemElement.closest('.dx-submenu');

    // check if instance already exists
    if (!((ScrollView.getInstance(el) as ScrollView) === undefined)) {
      return;
    }
    // define height
    el.style.height = '250px';
    // create scroll view
    return new ScrollView(el, {});
  }
}
