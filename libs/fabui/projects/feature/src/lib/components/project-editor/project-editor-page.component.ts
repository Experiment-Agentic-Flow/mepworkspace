import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectEditorComponent } from './project-editor/project-editor.component';

@Component({
  selector: 'fabui-project-editor-page',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ProjectEditorComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-editor-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-editor-page.component.scss'],
})
export class ProjectEditorPageComponent {}
