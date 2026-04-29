import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition } from '../custom-panels';

// Re-export for backward compatibility
export type { PanelPosition };

export interface SidePanelHeaderAction {
  icon: string;
  title: string;
  action: () => void;
  show?: () => boolean; // Optional function to determine if action should be shown
}

@Component({
  selector: 'fabui-side-panel-header',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcIconComponent],
  templateUrl: './side-panel-header.component.html',
  styleUrls: ['./side-panel-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelHeaderComponent {
  @Input() title: string = '';
  @Input() badgeText?: string; // Optional badge text (e.g., "1,000 items")
  @Input() showBadge: boolean = true; // Control badge visibility
  @Input() actions: SidePanelHeaderAction[] = []; // Array of action buttons
  @Input() isDetached: boolean = false; // Whether panel is detached

  // Individual action outputs for backward compatibility
  @Output() layoutToggle = new EventEmitter<void>();
  @Output() detach = new EventEmitter<void>();
  @Output() attach = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  onActionClick(action: SidePanelHeaderAction): void {
    action.action();
  }

  shouldShowAction(action: SidePanelHeaderAction): boolean {
    if (action.show) {
      return action.show();
    }
    return true;
  }
}
