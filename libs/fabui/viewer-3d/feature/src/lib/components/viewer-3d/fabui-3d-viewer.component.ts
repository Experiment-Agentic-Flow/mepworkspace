import { AsyncPipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { Viewer3DDataAccessConfig } from '@hcworkspace/fabui/viewer3D/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { init, loadRemote } from '@module-federation/runtime';

const remoteName = 'fab-3d-provider';

@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './fabui-3d-viewer.component.html',
  styleUrls: ['./fabui-3d-viewer.component.scss', './fabui-3d-viewer-formatting-fix.scss'],
})
export class Viewer3DComponent {
  readonly authFacade = inject(MepAuthenticateFacade);
  readonly #config = inject(Viewer3DDataAccessConfig);

  constructor() {
    const remoteEntry = this.#config.remoteEntry;  // Deployed/non-local use
    // const remoteEntry = `http://localhost:4800/mf-manifest.json`; // Local dev points directly at locally-served remote (nx serve fab-3d-viewer -> :4800)

    try {
      init({ name: 'mf-host', remotes: [{ name: remoteName, entry: remoteEntry, type: 'esm' }], shared: {} });
    } catch (e) {
      console.error('Error initializing Fab 3D Viewer Module Federation', e);
    }

    loadRemote(`${remoteName}/fab-3d-wc`, { from: 'runtime' })
      .then((moduleDefaultExport) => {
        console.log('Module Federation loaded successfully', moduleDefaultExport);
        (moduleDefaultExport as any).default();
      })
      .catch((e: unknown) => {
        console.log('Module Federation failed', e);
      });
  }
}
