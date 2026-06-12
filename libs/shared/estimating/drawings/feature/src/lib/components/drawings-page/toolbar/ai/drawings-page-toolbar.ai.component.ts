import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { AutomateSearchCategoryComponent } from '../../../automate-search-category/automate-search-category.component';

@Component({
  selector: 'mep-drawings-page-toolbar-ai',
  imports: [IconButtonComponent, DxPopupModule, AutomateSearchCategoryComponent, TranslocoPipe],
  template: `
    <mep-icon-button
      (click)="isPopupVisible.set(true)"
      [isDisabled]="isDisabled()"
      dataTestId="runAIForDrawingsMenuButton"
      dataProductId="runAiForDrawingsGridToolbarButton"
      [icon]="{ svgSrc: 'assets/shared/images/ai-stars.svg' }"
      variant="alt-ghost"
      [tooltip]="{
        text:
          (isDisabled()
            ? 'drawingsFeature.runAIOnDrawings.selectFirstDrawing'
            : 'drawingsFeature.runAIOnDrawings.autoTakeoff'
          ) | transloco,
      }"
    />

    @if (isPopupVisible()) {
      <dx-popup
        id="runAIForSelectedDrawingsPopup"
        [visible]="true"
        [width]="'440px'"
        [height]="'auto'"
        [dragEnabled]="false"
        [showCloseButton]="false"
        [hideOnOutsideClick]="false"
        [showTitle]="true"
        titleTemplate="title"
        [wrapperAttr]="{ class: 'run-ai-popup-wrapper' }"
      >
        <div *dxTemplate="let data of 'title'">
          <div class="run-ai-popup-title">
            {{ 'drawingsFeature.runAIOnDrawings.aiTakeoff' | transloco }}
            <span class="beta-title">{{ 'drawingsFeature.runAIOnDrawings.beta' | transloco }}</span>
          </div>
        </div>
        <mep-automate-search-category
          [selectedDrawingIds]="selectedDigitalDrawingsIds()"
          (onClose)="isPopupVisible.set(false)"
        />
      </dx-popup>
    }
  `,
  styleUrl: './drawings-page-toolbar.ai.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageToolbarAiComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);

  readonly selectedDigitalDrawingsIds = computed(() => {
    const selectedIds = this.drawingsFacade.selectedDrawingIds();
    const selectedDigitalDrawings = this.drawingsFacade
      .allActiveDrawings()
      .filter((x) => selectedIds.has(x.id) && (x.imagePath || x.pngPath));
    return selectedDigitalDrawings.map((x) => x.id);
  });

  readonly isDisabled = computed(() => this.selectedDigitalDrawingsIds().length < 1);

  readonly isPopupVisible = signal(false);
}
