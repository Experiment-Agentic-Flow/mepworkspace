import { Component } from '@angular/core';
import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('vectortracer', () => {
  return {
    __esModule: true,
  };
});

@Component({
  selector: 'mep-point-style-viewer',
  standalone: false,
})
class PointStyleViewerComponent {}

jest.mock('@hcworkspace/shared/canvas-framework/feature', () => {
  return {
    PointStyleViewerComponent,
  };
});
