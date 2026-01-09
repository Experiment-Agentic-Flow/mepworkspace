import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BomPanelComponent } from '../viewer-3d/components/bom-panel/bom-panel.component';
import { BomDetachmentService } from '../viewer-3d/components/bom-panel/bom-detachment.service';

/**
 * Standalone BOM Panel Page for Detached Window
 * 
 * This component is used when the BOM panel is opened in a separate window.
 * It renders ONLY the BOM panel without the 3D viewer or navigation.
 */
@Component({
  selector: 'fabui-detached-bom-page',
  standalone: true,
  imports: [CommonModule, BomPanelComponent],
  template: `
    <div class="detached-bom-container">
      <fabui-bom-panel></fabui-bom-panel>
    </div>
  `,
  styles: [`
    .detached-bom-container {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: var(--modus-wc-color-base-100, #fff);
    }
    
    :host ::ng-deep fabui-bom-panel {
      display: block;
      width: 100%;
      height: 100%;
    }
    
    :host ::ng-deep fabui-bom-panel .bom-panel {
      height: 100vh;
      border: none;
      border-radius: 0;
    }
  `]
})
export class DetachedBomPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private bomDetachmentService = inject(BomDetachmentService);
  
  ngOnInit() {
    // Check if we have the detached query param
    this.route.queryParams.subscribe(params => {
      if (params['detached'] === 'true' && params['panel'] === 'bom') {
        console.log('✅ Detached BOM panel page loaded');
        // Initialize detachment service to set up cross-window communication
        this.bomDetachmentService.initialize();
      }
    });
  }
}
