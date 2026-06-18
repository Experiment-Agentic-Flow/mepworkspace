import { AsyncPipe } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { init, loadRemote } from '@module-federation/runtime';

// The manifest is loaded through the /fabshop3d reverse-proxy (proxy.conf.json / nginx.conf)
// so the browser sees a same-origin request and the CORS restriction is avoided
// during localhost development. In cloud environments, use the host origin directly.
const isLocalhost = window.location.hostname === 'localhost';
const remoteEntry = isLocalhost
  ? `${window.location.origin}/fabshop3d/mf-manifest.json`
  : `${window.location.origin}/mf-manifest.json`;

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
})
export class Viewer3DComponent {
  readonly authFacade = inject(MepAuthenticateFacade);
}
