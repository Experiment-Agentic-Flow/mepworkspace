import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TermsOfServiceApi } from '@hcworkspace/shared/platform/terms-of-service/api';
import { PdfViewerConfig } from '@hcworkspace/shared/platform/terms-of-service/ui';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TermsRendererComponent } from './terms-renderer.component';

@Component({
  selector: 'mep-terms-view', template: '',
  standalone: false
})
class TermsViewComponent {
  @Input() pdfUrl;
  @Input() pdfConfig: PdfViewerConfig;
}

describe('TermsRendererComponent', () => {
  let component: TermsRendererComponent;
  let fixture: ComponentFixture<TermsRendererComponent>;

  const termsOfServiceApiStub: TermsOfServiceApi = <any>{
    termsDownloadUrl$: EMPTY
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ TermsRendererComponent,  MockComponent(TermsViewComponent) ],
      providers: [
        { provide: TermsOfServiceApi, useValue: termsOfServiceApiStub }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the pdfUrl$ with the url from TermsOfServiceApi', () => {
    const termsApi = TestBed.inject(TermsOfServiceApi);
    termsApi.termsDownloadUrl$ = of('test-url');

    fixture = TestBed.createComponent(TermsRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const emits: string[] = [];
    component.pdfUrl$.subscribe(e => emits.push(e));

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
