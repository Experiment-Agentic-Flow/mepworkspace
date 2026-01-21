import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupActionsComponent } from './product-popup-actions.component';
import { DxButtonModule, DxDropDownBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { DownloadOptions } from '@hcworkspace/vendorweb3d/shared/model';
import { SimpleChanges, provideZoneChangeDetection } from '@angular/core';

describe('ProductPopupActionsComponent', () => {
  let component: ProductPopupActionsComponent;
  let fixture: ComponentFixture<ProductPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupActionsComponent],
      imports: [DxButtonModule, DxDropDownBoxModule, DxTextBoxModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupActionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should emit add event', () => {
    jest.spyOn(component.add, 'emit');

    component.addToDownloadList({} as DownloadOptions);

    expect(component.isAddDownloadsExpanded).toBe(false);
    expect(component.add.emit).toHaveBeenCalled();
  });

  it('should emit download event', () => {
    jest.spyOn(component.download, 'emit');

    component.downloadFiles({} as DownloadOptions);

    expect(component.isDownloadExpanded).toBe(false);
    expect(component.download.emit).toHaveBeenCalled();
  });

  describe('downloadStatusMessage', () => {
    it('should return "Downloading File..." when isDownloadingSingleFile is true', () => {
      component.isDownloadingSingleFile = true;
      component.downloadProgressPercent = 0;
      expect(component.downloadStatusMessage).toBe('Downloading File...');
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

  describe('ngOnChanges', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should close and reopen isDownloadExpanded when isDownloadExpanded is open during toastNotification disappears', () => {
      component.isDownloadExpanded = true;

      const changes: SimpleChanges = {
        toastNotification: {
          previousValue: true,
          currentValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(changes);

      expect(component.isDownloadExpanded).toBe(false);

      jest.runAllTimers();

      expect(component.isDownloadExpanded).toBe(true);
    });

    it('should close and reopen isAddDownloadsExpanded when isAddDownloadsExpanded is open during toastNotification changes', () => {
      component.isAddDownloadsExpanded = true;

      const changes: SimpleChanges = {
        toastNotification: {
          previousValue: true,
          currentValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(changes);

      expect(component.isAddDownloadsExpanded).toBe(false);

      jest.runAllTimers();

      expect(component.isAddDownloadsExpanded).toBe(true);
    });

    it('should not reopen drop down when is its not open during toastNotification changes', () => {
      component.isAddDownloadsExpanded = false;
      component.isDownloadExpanded = false;

      const changes: SimpleChanges = {
        toastNotification: {
          previousValue: true,
          currentValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(changes);

      expect(component.isAddDownloadsExpanded).toBe(false);
      expect(component.isDownloadExpanded).toBe(false);
    });
  });
});
