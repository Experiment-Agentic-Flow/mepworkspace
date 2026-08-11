import { Component, Input, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TermsOfServiceFacade } from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { PdfViewerConfig } from '@hcworkspace/shared/platform/terms-of-service/ui';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TermsRendererComponent } from './terms-renderer.component';

@Component({
  selector: 'mep-terms-view',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TermsViewComponent {
  @Input() pdfUrl;
  @Input() pdfConfig: PdfViewerConfig;
}

describe('TermsRendererComponent', () => {
  let component: TermsRendererComponent;
  let fixture: ComponentFixture<TermsRendererComponent>;

  const termsOfServiceFacadeStub = {
    termsDownloadUrl$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TermsRendererComponent, MockComponent(TermsViewComponent)],
      providers: [
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the pdfUrl$ with the url from termsFacade', () => {
    const termsFacade = TestBed.inject(TermsOfServiceFacade);
    termsFacade.termsDownloadUrl$ = of('test-url');

    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.pdfUrl$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('test-url');
  });

  it('should set showDownloadButton to true on pdfViewerConfiguration object', () => {
    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.pdfViewerConfiguration.showDownloadButton).toBeTruthy();
    expect(component.pdfViewerConfiguration.height).toEqual('90vh');
  });
});
