import { PdfViewerConfig } from './../../models/pdf-viewer-config.model';
import { provideZoneChangeDetection } from '@angular/core';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsViewComponent } from './terms-view.component';
import { defaultPdfViewerConfig } from '../../models/pdf-viewer-config.model';

describe('TermsViewComponent', () => {
  let component: TermsViewComponent;
  let fixture: ComponentFixture<TermsViewComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TermsViewComponent],
      imports: [NgxExtendedPdfViewerModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set pdfConfig to defaultPdfViewerConfig when pdfConfig input is not undefined', () => {
    expect(component.pdfConfig).toEqual(defaultPdfViewerConfig);
  });

  it('should set pdfConfig with input value', () => {
    const inputPdfConfig: PdfViewerConfig = {
      ...defaultPdfViewerConfig,
      showBookmarkButton: true
    };

    component.pdfConfig = inputPdfConfig;
    component.ngOnInit();

    expect(component.pdfConfig).toEqual(inputPdfConfig);
  });
});
