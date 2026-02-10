import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { toSignal } from '@angular/core/rxjs-interop';
import { SidePanelComponent } from './side-panel/side-panel.component';
/**
 * Viewer 3D Component
 *
 * Main component for the 3D viewer with Bill of Materials integration.
 */
@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    SidePanelComponent, // Must be standalone: true in its @Component decorator
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss'],
})
export class Viewer3DComponent implements OnInit {
  // Facade for state management
  public readonly viewer3DFacade = inject(Viewer3DFacade);

  // Signals for component state
  public readonly billOfMaterials = toSignal(this.viewer3DFacade.billOfMaterials$, {
    initialValue: [] as BOMItem[],
  });
  public readonly loading = toSignal(this.viewer3DFacade.loading$, { initialValue: false });
  public readonly error = toSignal(this.viewer3DFacade.error$, { initialValue: null });

  ngOnInit(): void {
    // Load bill of materials on init
    this.viewer3DFacade.getBillOfMaterials();
  }
}
