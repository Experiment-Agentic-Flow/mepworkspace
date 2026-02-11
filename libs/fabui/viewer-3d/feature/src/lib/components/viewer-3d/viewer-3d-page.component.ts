import { Component } from '@angular/core';
import { Viewer3DComponent } from './viewer-3d.component';

  /**
 * Projects page wrapper component for routing
 */
@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [Viewer3DComponent],
  template: `<fabui-viewer-3d></fabui-viewer-3d>`,
})
export class Viewer3DPageComponent {}
