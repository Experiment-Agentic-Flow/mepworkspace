import { Component } from '@angular/core';
import { Viewer3dComponent } from './viewer-3d.component';

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [Viewer3dComponent],
  template: `<fabui-viewer-3d></fabui-viewer-3d>`,
})
export class Viewer3dPageComponent {}
