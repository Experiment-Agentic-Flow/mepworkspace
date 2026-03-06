import { CommonModule } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';
import { Project } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'fabui-model-panel-project-selector',
  standalone: true,
  imports: [CommonModule, ModusWcSelectComponent],
  templateUrl: './model-panel-project-selector.component.html',
  styleUrl: './model-panel-project-selector.component.scss',
})
export class ModelPanelProjectSelectorComponent {
  // Inputs
  readonly projects = input<Project[]>([]);
  readonly selectedProject = input<Project | null>(null);
  readonly loadingProjects = input<boolean>(false);

  // Outputs
  readonly projectSelected = output<Project>();

  // Computed: Project options for Modus select
  readonly projectOptions = computed(() => {
    const projs = this.projects();
    return projs.map((project) => ({
      value: project.id,
      label: project.name,
    }));
  });

  // Computed: Selected project ID
  readonly selectedProjectId = computed(() => {
    const selected = this.selectedProject();
    return selected?.id || '';
  });

  onProjectChange(event: any): void {
    // Extract value from inputChange event
    // The Modus component emits: { target: { value: string } }
    const projectId =
      event.target?.value ?? event.detail?.value ?? event.detail?.target?.value ?? event.detail ?? event;

    if (!projectId) return;

    // Find the project by ID
    const project = this.projects().find((p) => p.id === projectId);
    if (project) {
      this.projectSelected.emit(project);
    }
  }
}
