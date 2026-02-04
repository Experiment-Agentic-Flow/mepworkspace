import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PdfPreviewPopupComponent } from './pdf-preview-popup.component';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('PdfPreviewPopupComponent', () => {
  let component: PdfPreviewPopupComponent;
  let fixture: ComponentFixture<PdfPreviewPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PdfPreviewPopupComponent,
        DxPopupModule,
        CommonModule,
        NgxExtendedPdfViewerModule,
        DxButtonModule,
        SharedUserInterfaceMepSpinnerModule,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(PdfPreviewPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  beforeAll(() => {
    global.URL.createObjectURL = jest.fn(() => 'blob:mocked-url');
    global.URL.revokeObjectURL = jest.fn();
  });

  afterAll(() => {
    (global.URL.createObjectURL as jest.Mock).mockRestore?.();
    (global.URL.revokeObjectURL as jest.Mock).mockRestore?.();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup when close() is called', () => {
    const spy = jest.spyOn(component.closePopup, 'emit');
    component.close();
    expect(spy).toHaveBeenCalled();
  });

  it('should set pdfSrc and loading=false when pdfBytes changes', () => {
    const testBytes = new Uint8Array([1, 2, 3]).buffer;
    component.pdfBytes = testBytes;
    component.ngOnChanges({
      pdfBytes: { currentValue: testBytes, previousValue: undefined, firstChange: true, isFirstChange: () => true },
    });
    expect(component.pdfSrc).toContain('blob:');
    expect(component.loading).toBe(false);
  });

  it('should not set pdfSrc if pdfBytes is undefined', () => {
    component.pdfBytes = undefined as any;
    component.ngOnChanges({
      pdfBytes: { currentValue: undefined, previousValue: undefined, firstChange: true, isFirstChange: () => true },
    });
    expect(component.pdfSrc).toBeUndefined();
  });

  it('should revoke object URL when close() is called and pdfSrc is set', () => {
    component.pdfSrc = 'blob:mocked-url';
    const revokeSpy = jest.spyOn(URL, 'revokeObjectURL');
    component.close();
    expect(revokeSpy).toHaveBeenCalledWith('blob:mocked-url');
  });
});
