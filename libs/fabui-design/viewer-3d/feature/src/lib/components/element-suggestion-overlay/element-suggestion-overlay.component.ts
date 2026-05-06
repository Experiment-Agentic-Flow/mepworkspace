import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
  signal,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-element-suggestion-overlay',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './element-suggestion-overlay.component.html',
  styleUrls: ['./element-suggestion-overlay.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ElementSuggestionOverlayComponent {
  readonly selectedCount = input<number>(0);
  readonly chainLength = input<number>(0);
  readonly isCompact = input<boolean>(false);
  readonly statusMessage = input<string>('');
  readonly statusType = input<'info' | 'success' | 'error'>('info');
  readonly pathSelectionMode = input<boolean>(false);
  readonly isMobileViewport = input<boolean>(false);
  readonly shiftHeld = input<boolean>(false);
  readonly showShortcuts = input<boolean>(true);

  readonly growForward = output<void>();
  readonly growBackward = output<void>();
  readonly pathToggle = output<void>();
  readonly cancelPath = output<void>();

  collapsed = signal(false);

  readonly visible = computed(() => this.selectedCount() > 0);

  readonly selectionLabel = computed(() => {
    const count = this.selectedCount();
    return count === 1 ? '1 element selected' : `${count} elements selected`;
  });

  toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }
}
