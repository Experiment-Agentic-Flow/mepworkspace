import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { NoAccessModalComponent } from '../components/no-access-modal/no-access-modal.component';
import { NotificationsManagerService } from '../services';
import { FileGenerationComponent } from './file-generation.component';

describe('FileGenerationComponent', () => {
  let component: FileGenerationComponent;
  let fixture: ComponentFixture<FileGenerationComponent>;
  let nativeElement: HTMLElement;
  let notificationsManagerMock: {
    toastConfig: ReturnType<typeof signal>;
    dismissToast: jest.Mock;
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    notificationsManagerMock = {
      toastConfig: signal(null).asReadonly() as ReturnType<typeof signal>,
      dismissToast: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FileGenerationComponent],
      providers: [{ provide: NotificationsManagerService, useValue: notificationsManagerMock }],
    })
      .overrideComponent(FileGenerationComponent, {
        remove: { imports: [NoAccessModalComponent] },
        add: { imports: [MockComponent(NoAccessModalComponent)] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(FileGenerationComponent);
    component = fixture.componentInstance;
    nativeElement = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the file generation container', () => {
    const container = nativeElement.querySelector('.file-generation-container');

    expect(container).toBeTruthy();
  });

  it('should render a router outlet inside the container', () => {
    const container = nativeElement.querySelector('.file-generation-container');
    const outlet = nativeElement.querySelector('router-outlet');

    expect(container?.contains(outlet)).toBe(true);
  });

  it('should render only one router outlet', () => {
    const outlets = nativeElement.querySelectorAll('router-outlet');

    expect(outlets.length).toBe(1);
  });

  it('should dismiss toast when dismiss callback is invoked', () => {
    (component as unknown as { dismissToast: () => void }).dismissToast();

    expect(notificationsManagerMock.dismissToast).toHaveBeenCalledTimes(1);
  });
});
