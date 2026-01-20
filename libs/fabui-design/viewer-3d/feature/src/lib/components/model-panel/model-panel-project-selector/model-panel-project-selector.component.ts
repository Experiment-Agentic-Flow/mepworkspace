import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'fabui-model-panel-project-selector',
  standalone: true,
  imports: [CommonModule, ModusWcSelectComponent],
  template: `
    <div class="project-selector-container">
      <label class="project-selector-label">
        <i class="modus-icons label-icon">folder</i>
        Project
      </label>
      
      <modus-wc-select
        class="project-select"
        size="md"
        [options]="projectOptions()"
        [value]="selectedProjectId()"
        (valueChange)="onProjectChange($event)"
        [disabled]="loadingProjects()"
        [fullWidth]="true">
      </modus-wc-select>
      
      @if (loadingProjects()) {
        <div class="loading-indicator">
          <div class="spinner-icon"></div>
          <span>Loading projects...</span>
        </div>
      }
    </div>
  `,
  styleUrl: '../model-panel.component.scss'
})
export class ModelPanelProjectSelectorComponent {
  // Inputs
  readonly projects = input<ProjectResponse[]>([]);
  readonly selectedProject = input<ProjectResponse | null>(null);
  readonly loadingProjects = input<boolean>(false);
  
  // Outputs
  readonly projectSelected = output<ProjectResponse>();
  
  // Computed: Project options for Modus select
  readonly projectOptions = computed(() => {
    const projs = this.projects();
    return projs.map(project => ({
      value: project.id,
      label: project.name
    }));
  });
  
  // Computed: Selected project ID
  readonly selectedProjectId = computed(() => {
    const selected = this.selectedProject();
    return selected?.id || '';
  });
  
  onProjectChange(event: any): void {
    // Extract value from custom select component event
    // The custom component emits: { detail: { value: string } }
    const projectId = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    
    if (!projectId) return;
    
    // Find the project by ID
    const project = this.projects().find(p => p.id === projectId);
    if (project) {
      this.projectSelected.emit(project);
    }
  }
}
