import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabelBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';

@Component({
  selector: 'fabui-project-info-box',
  standalone: true,
  imports: [CommonModule, LabelBadgeComponent],
  templateUrl: './project-info-box.component.html',
  styleUrl: '../project-details-sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectInfoBoxComponent {
  // Inputs
  projectName = input.required<string>();
  projectDescription = input.required<string>();
  priority = input.required<string>();

  // Computed
  showPriorityBadge = computed(() => this.priority() !== 'medium');

  // Methods
  getPriorityColor(): 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary' {
    const prio = this.priority();
    if (prio === 'critical' || prio === 'high') {
      return 'danger';
    } else if (prio === 'low') {
      return 'tertiary';
    } else {
      return 'warning';
    }
  }
}
