import { TestBed } from '@angular/core/testing';

import { OverlaySettingsService } from './overlay-settings.service';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';

describe('OverlaySettingsService', () => {
  let overlaySettingsService: OverlaySettingsService;
  let canvasManager: CanvasManager;

  beforeEach(() => {  
    canvasManager = MockService(CanvasManager);

    TestBed.configureTestingModule({
      providers: [ 
        OverlaySettingsService,
        { provide: CanvasManager, useValue: canvasManager }
       ],
    });

    overlaySettingsService = TestBed.inject(OverlaySettingsService);
  });

  it('should create', () => {
    expect(overlaySettingsService).toBeTruthy();
  });

  describe('hideImage()', () => {
    it('should call hideImage on canvas manager ', () => {
      jest.spyOn(canvasManager, 'hideImage');

      overlaySettingsService.hideImage(true);

      expect(canvasManager.hideImage).toHaveBeenCalledWith(true);
    });
  });

  describe('showImage()', () => {
    it('should call showImage on canvas manager ', () => {
      jest.spyOn(canvasManager, 'showImage');

      overlaySettingsService.showImage(true,0.5);

      expect(canvasManager.showImage).toHaveBeenCalledWith(true,0.5);
    });
  });

  describe('changeImageColor', () => {
    it('should call changeImageColor on canvas manager ', () => {
      jest.spyOn(canvasManager, 'changeImageColor');

      overlaySettingsService.changeImageColor(true,'red');

      expect(canvasManager.changeImageColor).toHaveBeenCalledWith(true,'red');
    });
  });

  describe('changeImageOpacity', () => {
    it('should call changeImageOpacity on canvas manager ', () => {
      jest.spyOn(canvasManager, 'changeImageOpacity');

      overlaySettingsService.changeImageOpacity(true,0.7);

      expect(canvasManager.changeImageOpacity).toHaveBeenCalledWith(true,0.7);
    });
  });

});
