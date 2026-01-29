import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, inject } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BillOfMaterials } from '@hcworkspace/fabui/viewer3D/models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  billOfMaterials = signal<BillOfMaterials[]>([]);
  loading = signal(false);

  constructor() {
    // Subscribe to bill of materials data
    this.viewer3DFacade.billOfMaterials$
      .pipe(takeUntilDestroyed())
      .subscribe((billOfMaterials) => {
        this.billOfMaterials.set(billOfMaterials);
      });

    // Subscribe to loading state
    this.viewer3DFacade.loading$
      .pipe(takeUntilDestroyed())
      .subscribe((loading: boolean) => {
        this.loading.set(loading);
      });
  }

  ngOnInit(): void {
    // Load bill of materials on init
    this.viewer3DFacade.getBillOfMaterials();
  }
}
