import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';

interface DrawingStatusItem {
  id: StatusType;
  text: string;
  cssClass: string;
}

@Component({
  selector: 'mep-drawing-status-select',
  imports: [FormsModule, NgSelectModule],
  host: {
    '[class.drawing-status-select--regular]': 'variant() === "regular"',
    '[class.drawing-status-select--compact]': 'variant() === "compact"',
  },
  template: `
    @if (selectedStatusItem()) {
      @if (isReadonly()) {
        <span
          class="drawing-status-badge drawing-status-badge-label drawing-status-badge-readonly"
          [class]="selectedStatusItem()?.cssClass"
        >
          {{ selectedStatusItem()?.text }}
        </span>
      } @else {
        <div class="status-drop-down-wrapper">
          <ng-select
            class="status-drop-down has-selected-badge"
            [clearable]="false"
            [searchable]="false"
            [items]="statusItems()"
            [ngModel]="selectedStatus()"
            [closeOnSelect]="true"
            bindLabel="text"
            bindValue="id"
            appendTo="body"
            (change)="onChange($event)"
          >
            <ng-template ng-option-tmp let-item="item">
              <span class="drawing-status-badge drawing-status-badge-option" [class]="item.cssClass">
                {{ item.text }}
              </span>
            </ng-template>
          </ng-select>

          <span
            class="drawing-status-badge drawing-status-badge-label drawing-status-badge-selected"
            [class]="selectedStatusItem()?.cssClass"
          >
            {{ selectedStatusItem()?.text }}
          </span>
        </div>
      }
    }
  `,
  styleUrl: './drawing-status-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingStatusSelectComponent {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly translocoService = inject(TranslocoService);

  readonly drawingId = input.required<string>();
  readonly isReadonly = input(false);
  readonly variant = input<'regular' | 'compact'>('regular');

  private readonly drawing = computed(() =>
    this.drawingsFacade.allActiveDrawings().find((item) => item.id === this.drawingId())
  );
  private readonly allStatusItems = computed<DrawingStatusItem[]>(() => [
    {
      id: StatusType.None,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
      cssClass: 'drawing-status-badge--none',
    },
    {
      id: StatusType.InProgress,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
      cssClass: 'drawing-status-badge--in-progress',
    },
    {
      id: StatusType.Complete,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
      cssClass: 'drawing-status-badge--complete',
    },
    {
      id: StatusType.NewVersion,
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.newVersion'),
      cssClass: 'drawing-status-badge--new-version',
    },
  ]);
  readonly selectedStatus = computed(() => this.drawing()?.status);
  readonly selectedStatusItem = computed(() => this.allStatusItems().find((item) => item.id === this.selectedStatus()));
  readonly statusItems = computed(() => {
    if (this.selectedStatus() !== StatusType.NewVersion) {
      return this.allStatusItems().filter((item) => item.id !== StatusType.NewVersion);
    }

    return this.allStatusItems();
  });

  onChange(statusItem: DrawingStatusItem) {
    const drawing = this.drawing();
    this.drawingsFacade.editDrawingStatus(drawing.id, statusItem.id, drawing.status);
  }
}
