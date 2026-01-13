import { CommonModule } from '@angular/common';
import { Component, input, InputSignal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'fabui-project-list-stats',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-list-stats.component.html',
  styleUrls: ['./project-list-stats.component.scss'],
})
export class ProjectListStatsComponent {
  // Inputs
  initialLoad: InputSignal<boolean> = input.required<boolean>();
  loading: InputSignal<boolean> = input.required<boolean>();
  activeProjectsCount: InputSignal<number> = input.required<number>();
  totalProjects: InputSignal<number> = input.required<number>();
  averageCompletion: InputSignal<number> = input.required<number>();
}
