import { PdfViewerModule } from 'ng2-pdf-viewer';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsViewComponent } from './terms-view.component';

describe('TermsViewComponent', () => {
  let component: TermsViewComponent;
  let fixture: ComponentFixture<TermsViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TermsViewComponent],
      imports: [PdfViewerModule]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsViewComponent);
    component = fixture.componentInstance;
    component.pdfUrl = 'pdf-download-url';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should configure url for pdf source', () => {
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.pdfSource.url).toEqual(component.pdfUrl);
  });
});
