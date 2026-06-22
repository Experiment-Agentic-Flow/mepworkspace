import { AsyncPipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { init, loadRemote } from '@module-federation/runtime';

// Always request the manifest through the same-origin /fabshop3d reverse-proxy.
// This avoids browser CORS issues in both localhost (proxy.conf.json) and cloud (nginx.conf).
//const remoteEntry = `${window.location.origin}/fabshop3d/mf-manifest.json`;
const remoteEntry = 'https://dev-fabshop3d.mepdevelopment.net/mf-manifest.json';
//const remoteEntry = `http://localhost:4800/mf-manifest.json`;

const remoteName = 'fab-3d-provider';

try {
  init({
    name: 'mf-host',
    remotes: [
      {
        name: remoteName,
        entry: remoteEntry,
        type: 'esm',
      },
    ],
    shared: {},
  });
} catch (e) {
  console.error('Error initializing Fab 3D Viewer Module Federation', e);
}

loadRemote(`${remoteName}/fab-3d-wc`, {
  from: 'runtime',
})
  .then((moduleDefaultExport) => {
    console.log('Module Federation loaded successfully', moduleDefaultExport);
    (moduleDefaultExport as any).default();
  })
  .catch((e: unknown) => {
    console.log('Module Federation failed', e);
    // Perhaps defined a fallback component here, or set a flag to show a fallback component
    // Also consider moving this inside the component to use the state to show a loading spinner
  });

@Component({
  selector: 'fabui-3d-viewer',
  standalone: true,
  imports: [AsyncPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './fabui-3d-viewer.component.html',
  styleUrls: ['./fabui-3d-viewer.component.scss', './fabui-3d-viewer-formatting-fix.scss'],
  styles: ['trb-fab-3d-viewer { height: 100%; }'],
})
export class Viewer3DComponent {
  readonly authFacade = inject(MepAuthenticateFacade);
}
