import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DownloadsPopupActionsComponent } from './downloads-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';

describe('DownloadsPopupActionsComponent', () => {
  let component: DownloadsPopupActionsComponent;
  let fixture: ComponentFixture<DownloadsPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadsPopupActionsComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsPopupActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit clear event', () => {
    jest.spyOn(component.clear, 'emit');

    component.clearList();

    expect(component.clear.emit).toHaveBeenCalled();
  });

  it('should emit add event', () => {
    jest.spyOn(component.add, 'emit');

    component.addToDownload();

    expect(component.add.emit).toHaveBeenCalled();
  });

  it('should emit download event', () => {
    jest.spyOn(component.download, 'emit');

    component.downloadFiles();

    expect(component.download.emit).toHaveBeenCalled();
  });

  it('should emit cancel event', () => {
    jest.spyOn(component.cancel, 'emit');

    component.cancelDownloading();

    expect(component.cancel.emit).toHaveBeenCalled();
  });

  describe('downloadStatusMessage', () => {
    it('should return "Downloading File..." when isDownloadingSingleFile is true', () => {
      component.isDownloadingSingleFile = true;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Downloading File...');
    });

    it('should return "Cancelling Download..." when isCancelingDownload is true', () => {
      component.isCancelingDownload = true;
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Cancelling Download...');
    });

    it('should return progress percent with two decimals when multiple files and downloadProgressPercent > 0', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 42.2;
      expect(component.downloadStatusMessage).toBe('Downloading Files... (42.20%)');
    });

    it('should return progress percent with two decimals when multiple files and downloadProgressPercent has more decimals', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 42.1234;
      expect(component.downloadStatusMessage).toBe('Downloading Files... (42.12%)');
    });

    it('should return "Downloading Files..." when multiple files and downloadProgressPercent is 0', () => {
      component.isDownloadingSingleFile = false;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Downloading Files...');
    });
  });
});
