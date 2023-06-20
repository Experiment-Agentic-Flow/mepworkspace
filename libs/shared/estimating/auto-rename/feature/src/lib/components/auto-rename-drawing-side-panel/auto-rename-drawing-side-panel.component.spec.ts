import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingAutoRenameSidePanelComponent } from './auto-rename-drawing-side-panel.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

import { AutoRenameDrawingImageService } from '../../application-services/auto-rename-drawing-image.service';
import { SimpleChange } from '@angular/core';
import { AutoRenameSelectionPreviewComponent } from '../auto-rename-selection-preview/auto-rename-selection-preview.component';

describe('DrawingAutoRenameSidePanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingAutoRenameSidePanelComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AutoRenameSelectionPreviewComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AutoRenameDrawingImageService, useFactory: () => MockService(AutoRenameDrawingImageService) },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit drawingComparePanelCancelled when panel is closed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    component.isDrawingNameSnapshotSelected = true;
    component.drawingNameSnapshotImageURL = 'data-url';
    fixture.detectChanges();

    spyOn(component.cancelClicked, 'emit');
    component.onPanelClosedClicked();

    expect(component.isOpen).toBeFalse();
    expect(component.isDrawingNameSnapshotSelected).toEqual(false);
    expect(component.drawingNameSnapshotImageURL).toBeNull();
    expect(component.cancelClicked.emit).toHaveBeenCalled();
  });

  it('should emit drawingComparePanelCancelled when cancel button is pressed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    component.isDrawingNameSnapshotSelected = true;
    component.drawingNameSnapshotImageURL = 'data-url';
    fixture.detectChanges();

    spyOn(component.cancelClicked, 'emit');
    component.onCancelButtonClicked();

    expect(component.isOpen).toBeFalse();
    expect(component.isDrawingNameSnapshotSelected).toEqual(false);
    expect(component.drawingNameSnapshotImageURL).toBeNull();
    expect(component.cancelClicked.emit).toHaveBeenCalled();
  });

  it('should emit continueClicked when the continue button is pressed', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.continueClicked, 'emit');
    component.onContinueButtonClicked();

    expect(component.continueClicked.emit).toHaveBeenCalled();
  });

  it('should emit drawingNameSnapshotAreaSelected when the snapshot area box is clicked', () => {
    const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingNameSnapshotAreaSelected, 'emit');
    component.onSelectDrawingNameSnapshotArea();

    expect(component.drawingNameSnapshotAreaSelected.emit).toHaveBeenCalled();
  });

  describe('ngOnChanges', () => {
    it('should assign drawingNameSnapshotImageURL with cropped image snapshot when drawingNameSnapshotData input is valid and image service returns single data URL', fakeAsync(() => {
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      const cropImageSpy = spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs').and.returnValue(
        Promise.resolve(['data-url'])
      );
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const drawingNameSnapshotData = {
        area: {},
        url: 'url',
        rotation: 0,
      };
      component.ngOnChanges({ drawingNameSnapshotData: new SimpleChange(null, drawingNameSnapshotData, true) });
      tick(100);

      expect(cropImageSpy).toHaveBeenCalledOnceWith(
        <any>[drawingNameSnapshotData.area],
        drawingNameSnapshotData.url,
        0,
        drawingNameSnapshotData.rotation
      );
      expect(component.drawingNameSnapshotImageURL).toEqual('data-url');
    }));

    it('should not assign drawingNameSnapshotImageURL when drawingNameSnapshotData input is valid and image service returns multiple data URLs', fakeAsync(() => {
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      const cropImageSpy = spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs').and.returnValue(
        Promise.resolve(['data-url-1', 'data-url-2', 'data-url-3'])
      );
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const drawingNameSnapshotData = {
        area: {},
        url: 'url',
        rotation: 0,
      };
      component.ngOnChanges({ drawingNameSnapshotData: new SimpleChange(null, drawingNameSnapshotData, true) });
      tick(100);

      expect(cropImageSpy).toHaveBeenCalledOnceWith(
        <any>[drawingNameSnapshotData.area],
        drawingNameSnapshotData.url,
        0,
        drawingNameSnapshotData.rotation
      );
      expect(component.drawingNameSnapshotImageURL).toBeUndefined();
    }));

    it('should cleanup snapshot images when drawingNameSnapshotData input is invalid', () => {
      const autoRenameDrawingImageService = TestBed.inject(AutoRenameDrawingImageService);
      const cropImageSpy = spyOn(autoRenameDrawingImageService, 'getCroppedImageDataURLs');
      const fixture = TestBed.createComponent(DrawingAutoRenameSidePanelComponent);
      const component = fixture.componentInstance;
      component.drawingNameSnapshotImageURL = 'data-url';
      component.isDrawingNameSnapshotSelected = true;
      fixture.detectChanges();

      const drawingNameSnapshotData = null;
      component.ngOnChanges({ drawingNameSnapshotData: new SimpleChange(null, drawingNameSnapshotData, true) });

      expect(cropImageSpy).not.toHaveBeenCalled();
      expect(component.drawingNameSnapshotImageURL).toBeNull();
      expect(component.isDrawingNameSnapshotSelected).toEqual(false);
    });
  });
});
