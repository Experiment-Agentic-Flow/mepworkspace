import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { 
  ModusWcButton,
  ModusWcBadge,
  ModusWcCard
} from '@trimble-oss/moduswebcomponents-angular';
import { MOCK_PROJECTS, Project } from '@hcworkspace/fabui/learning/data-access';

/**
 * Projects main component displaying list of projects
 */
@Component({
  selector: 'fabui-projects',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcCard
  ],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  // Using mock database - will be replaced with NgRx facade later
  projects = signal<Project[]>(MOCK_PROJECTS);

  ngOnInit(): void {
    // Will load data via facade in future
  }

  onCreateProject(): void {
    console.log('Create new project');
  }

  getStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      'In Progress': 'primary',
      'Planning': 'warning',
      'Completed': 'success',
      'On Hold': 'secondary'
    };
    return colorMap[status] || 'secondary';
  }
}

