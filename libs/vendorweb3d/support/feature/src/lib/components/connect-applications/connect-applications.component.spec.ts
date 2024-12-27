import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsComponent } from './connect-applications.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MockModule } from 'ng-mocks';
import { DxDropDownBoxModule } from 'devextreme-angular';

describe('ConnectApplicationsComponent', () => {
  let component: ConnectApplicationsComponent;
  let fixture: ComponentFixture<ConnectApplicationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConnectApplicationsComponent],
      imports: [MockModule(DxDropDownBoxModule)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectApplicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isExpanded to true on open', () => {
    component.onOpened();
    expect(component.isExpanded).toBeTruthy();
  });

  it('should set isExpanded to false on close', () => {
    component.onClosed();
    expect(component.isExpanded).toBeFalsy();
  });
});
