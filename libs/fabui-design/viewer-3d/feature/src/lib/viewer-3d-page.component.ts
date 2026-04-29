import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Viewer3dComponent } from './viewer-3d.component';

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [CommonModule, Viewer3dComponent],
  templateUrl: './viewer-3d-page.component.html',
  styleUrls: ['./viewer-3d-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Viewer3dPageComponent {}
