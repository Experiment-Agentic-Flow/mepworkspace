import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Viewer3dComponent } from './viewer-3d.component';

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [CommonModule, Viewer3dComponent],
  template: `<fabui-viewer-3d></fabui-viewer-3d>`,
  styles: [
    `
      .feature-disabled-message {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 2rem;

        p {
          font-size: 1.125rem;
          color: var(--modus-gray-7, #6a6e79);
        }
      }
    `,
  ],
})
export class Viewer3dPageComponent {}
