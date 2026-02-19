import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';

@Component({
  selector: 'fabui-bom-detached-page',
  standalone: true,
  imports: [CommonModule, BomPanelComponent],
  template: `
    <div class="detached-page">
      <fabui-bom-panel></fabui-bom-panel>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
      overflow: hidden;
    }
    
    .detached-page {
      width: 100%;
      height: 100vh;
      overflow: hidden;
      background: white;
      display: flex;
      flex-direction: column;
    }
    
    fabui-bom-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    
    /* Hide any app chrome/navigation that might appear */
    ::ng-deep {
      fabui-layout,
      .fabui-layout,
      app-header,
      app-nav,
      modus-wc-navbar {
        display: none !important;
      }
    }
  `]
})
export class BomDetachedPageComponent {}

