import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsComponent } from './connect-applications.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { MockService } from 'ng-mocks';
import { ConnectApplicationService } from '../../services/connect-applications/connect-applications.service';
import { of } from 'rxjs';
import { CONNECT_APPLICATION_MOCK } from '@hcworkspace/vendorweb3d/support/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerStubDirective {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('ConnectApplicationsComponent', () => {
  let component: ConnectApplicationsComponent;
  let fixture: ComponentFixture<ConnectApplicationsComponent>;

  const connectApplicationServiceStub = MockService(ConnectApplicationService, {
    getConnectApplications: () => of(CONNECT_APPLICATION_MOCK),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConnectApplicationsComponent, MepSpinnerStubDirective],
      providers: [
        { provide: ConnectApplicationService, useValue: connectApplicationServiceStub },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectApplicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct properties for fabrication', () => {
    const fabrication = component.appConnectors.fabrication;
    expect(fabrication.title).toBe('Autodesk Fabrication');
    expect(fabrication.button).toBe('2024, 2025, and 2026 compatible');
    expect(fabrication.isExpanded).toBeFalsy();
  });

  it('should have correct properties for revit', () => {
    const revit = component.appConnectors.revit;
    expect(revit.title).toBe('Autodesk Revit');
    expect(revit.button).toBe('2024, 2025, and 2026 compatible');
    expect(revit.isExpanded).toBeFalsy();
  });

  it('should set isDownloadInProgress to true when onLoadingStateChange(true) is called', () => {
    component.isDownloadInProgress = false;
    component.onLoadingStateChange(true);
    expect(component.isDownloadInProgress).toBeTruthy();
  });

  it('should set isDownloadInProgress to false when onLoadingStateChange(false) is called', () => {
    component.isDownloadInProgress = true;
    component.onLoadingStateChange(false);
    expect(component.isDownloadInProgress).toBeFalsy();
  });

  it('should collapse all appConnectors when onLoadingStateChange is called', () => {
    component.appConnectors.fabrication.isExpanded = true;
    component.appConnectors.revit.isExpanded = true;

    component.onLoadingStateChange(true);

    expect(component.appConnectors.fabrication.isExpanded).toBeFalsy();
    expect(component.appConnectors.revit.isExpanded).toBeFalsy();
  });

  it('should not throw if appConnectors is empty', () => {
    component.appConnectors = {};
    expect(() => component.onLoadingStateChange(true)).not.toThrow();
  });
});
