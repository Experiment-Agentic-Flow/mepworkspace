import { Component } from '@angular/core';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('vectortracer', () => {
  return {
    __esModule: true,
  };
});

//

//

@Component({
  selector: 'mep-point-style-viewer',
  standalone: false
})
class PointStyleViewerComponent {}

jest.mock('@hcworkspace/shared/canvas-framework/feature', () => {
  return {
    PointStyleViewerComponent,
  };
});

//

class PdfLoader {
  get isSupported() {
    return true;
  }
}

class PdfRenderer {
  renderPdfToCanvas() {}
}

jest.mock('@hcworkspace/shared/utilities/pdf', () => {
  return {
    PdfLoader,
    PdfRenderer,
  };
});
