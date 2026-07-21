import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectApplicationsItemComponent } from './connect-applications-item.component';
import { ConnectApplicationService } from '../../../services/connect-applications/connect-applications.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { Renderer2, provideZoneChangeDetection } from '@angular/core';
import {
  CONNECT_APPLICATION_FILE_MOCK,
  CONNECT_APPLICATION_FILE_NAME_MOCK,
} from '@hcworkspace/vendorweb3d/support/model';

describe('ConnectApplicationsItemComponent', () => {
  let component: ConnectApplicationsItemComponent;
  let fixture: ComponentFixture<ConnectApplicationsItemComponent>;

  const connectApplicationServiceStub = MockService(ConnectApplicationService, {
    getConnectApplicationById: () => of(CONNECT_APPLICATION_FILE_MOCK),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConnectApplicationsItemComponent],
      providers: [
        { provide: ConnectApplicationService, useValue: connectApplicationServiceStub },
        Renderer2,
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectApplicationsItemComponent);
    component = fixture.componentInstance;
    component.id = `revit/${CONNECT_APPLICATION_FILE_NAME_MOCK}`;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should parse file name on init', () => {
    component.id = 'path/to/file.txt';
    component.ngOnInit();
    expect(component.fileNameWithExtension).toBe('file.txt');
  });

  it('should emit loading state and call service on initFile', () => {
    jest.spyOn(component.loadingStateChange, 'emit');
    jest.spyOn(component, 'downloadFileByUrl');

    const expectedFileName = `${CONNECT_APPLICATION_FILE_NAME_MOCK}`;
    component.initFile();

    expect(component.downloadFileByUrl).toHaveBeenCalledWith(CONNECT_APPLICATION_FILE_MOCK, expectedFileName);
    expect(component.loadingStateChange.emit).toHaveBeenCalledWith(true);
  });
});
