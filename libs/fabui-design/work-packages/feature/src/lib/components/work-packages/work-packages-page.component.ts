import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkPackagesComponent } from './work-packages.component';

@Component({
  selector: 'fabui-work-packages-page',
  standalone: true,
  imports: [CommonModule, WorkPackagesComponent],
  template: `<fabui-work-packages></fabui-work-packages>`,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
      }
    `,
  ],
})
export class WorkPackagesPageComponent {}
