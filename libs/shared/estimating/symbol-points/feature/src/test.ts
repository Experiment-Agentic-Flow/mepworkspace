import 'jest-preset-angular/setup-jest';
import { Component, Injectable, NgModule } from '@angular/core';

jest.mock('vectortracer', () => {
  return {
    __esModule: true,
  };
});

//

class SymbolPointsFacade {
  createCompanySymbolPoint() {}
  saveCompanySelectedSymbolPointIds() {}
}

jest.mock('@hcworkspace/shared/estimating/symbol-points/data-access', () => {
  return {
    SymbolPointsFacade,
  };
});

//

@Component({
  selector: 'mep-point-style-viewer',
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
