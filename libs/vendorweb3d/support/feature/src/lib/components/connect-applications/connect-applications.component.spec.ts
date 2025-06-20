import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsComponent } from './connect-applications.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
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
      providers: [{ provide: ConnectApplicationService, useValue: connectApplicationServiceStub }],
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
    expect(fabrication.button).toBe('2024 and 2025 compatible');
    expect(fabrication.isExpanded).toBeFalsy();
  });

  it('should have correct properties for revit', () => {
    const revit = component.appConnectors.revit;
    expect(revit.title).toBe('Autodesk Revit');
    expect(revit.button).toBe('2024 and 2025 compatible');
    expect(revit.isExpanded).toBeFalsy();
  });

  it('should set areApplicationLoading to true', () => {
    component.onLoadingStateChange(true);
    expect(component.areApplicationLoading).toBeTruthy();
  });

  it('should set areApplicationLoading to false', () => {
    component.onLoadingStateChange(false);
    expect(component.areApplicationLoading).toBeFalsy();
  });
});
