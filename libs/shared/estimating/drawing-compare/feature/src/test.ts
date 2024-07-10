import 'jest-preset-angular/setup-jest';

//

class CanvasManager {
  changeImageColor() {}
  changeImageOpacity() {}
  hideImage() {}
  removeOverlayImage() {}
  setOverlayImage() {}
  showImage() {}
}

jest.mock('@hcworkspace/shared/estimating/graphical-takeoff/data-access', () => {
  return {
    CanvasManager,
  };
});

//
