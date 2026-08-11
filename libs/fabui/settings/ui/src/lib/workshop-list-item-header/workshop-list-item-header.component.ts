/**
 * Tier 1 leaf — the header row of one workshop list item: name (or its inline rename editor), the
 * active/inactive toggle, and the rename/delete icon actions.
 *
 * Ported from fabui-design's `settings-shop-structure.component.html` workshop header
 * (`.workshop-header` block). Scope is deliberately narrow: this is the header row only — the
 * work-area list, the collapse/expand behaviour, and drag-and-drop reordering belong to the
 * container that composes this leaf into a full list item.
 *
 * DURABLE: ships to production verbatim. No dependency injection, no service/store/router/HTTP.
 * Everything it renders arrives as a resolved input; the container owns which workshop is mid-rename via
 * `editing` + `draftName`, mirroring the original's `editingState` / `editingValues` maps.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CdkDragHandle } from '@angular/cdk/drag-drop';
import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcIcon,
  ModusWcSwitch,
  ModusWcTooltip,
} from '@trimble-oss/moduswebcomponents-angular';
import { WorkshopListItemVm } from '@hcworkspace/fabui/settings/models';

@Component({
  selector: 'fabui-workshop-list-item-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkDragHandle, ModusWcBadge, ModusWcButton, ModusWcIcon, ModusWcSwitch, ModusWcTooltip],
  templateUrl: './workshop-list-item-header.component.html',
  styleUrl: './workshop-list-item-header.component.scss',
})
export class WorkshopListItemHeaderComponent {
  /** Fully-resolved view-model. The leaf renders it; it derives nothing itself. */
  readonly workshop = input.required<WorkshopListItemVm>();

  // Designed states, driven by the container — mirrors WorkshopTreeNode.isEditing / draftName.
  /** Inline rename is open on this header. */
  readonly editing = input(false);
  /** Current draft value while `editing()` is true. Ignored otherwise. */
  readonly draftName = input('');
  readonly disabled = input(false);

  /** Fired once when the rename input opens, before any keystroke. */
  readonly editStart = output<void>();
  /** Fired on every keystroke in the rename input; the container owns the draft value. */
  readonly draftNameChange = output<string>();
  /** Save clicked, or Enter pressed, in the rename input. */
  readonly renameCommit = output<void>();
  /** Cancel clicked, or Escape pressed, in the rename input. */
  readonly renameCancel = output<void>();
  /** Active/inactive switch toggled. */
  readonly activeToggle = output<boolean>();
  readonly deleteWorkshop = output<void>();

  protected onDraftInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.draftNameChange.emit(target?.value ?? '');
  }

  protected onActiveToggle(event: CustomEvent<boolean> | Event): void {
    this.activeToggle.emit(this.extractBoolean(event));
  }

  /** Extract a boolean value from a Modus switch event — CustomEvent<boolean>, or a plain DOM Event. */
  private extractBoolean(event: CustomEvent<boolean> | Event): boolean {
    if (event instanceof CustomEvent) {
      return Boolean(event.detail);
    }
    const target = event.target as HTMLInputElement | null;
    return target?.checked ?? false;
  }
}
