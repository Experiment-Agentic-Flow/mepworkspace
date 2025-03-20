import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsComponent } from './connect-applications.component';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { MockModule, MockService } from 'ng-mocks';
import { DxDropDownBoxModule } from 'devextreme-angular';
import { ConnectApplicationService } from '../../services/connect-applications/connect-applications.service';
import { of } from 'rxjs';
import { CONNECT_APPLICATION_MOCK, ConnectAppTypesEnum } from '@hcworkspace/vendorweb3d/support/model';

@Directive({
  selector: '[mepSpinner]',
  standalone: false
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
      imports: [MockModule(DxDropDownBoxModule)],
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

  it('should set isFabricationExpanded to true on open', () => {
    component.onOpened(ConnectAppTypesEnum.Fabrication);
    expect(component.isFabricationExpanded).toBeTruthy();
  });

  it('should set isFabricationExpanded to false on close', () => {
    component.onClosed(ConnectAppTypesEnum.Fabrication);
    expect(component.isFabricationExpanded).toBeFalsy();
  });

  it('should set isRevitExpanded to true on open', () => {
    component.onOpened(ConnectAppTypesEnum.Revit);
    expect(component.isRevitExpanded).toBeTruthy();
  });

  it('should set isRevitExpanded to false on close', () => {
    component.onClosed(ConnectAppTypesEnum.Revit);
    expect(component.isRevitExpanded).toBeFalsy();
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
