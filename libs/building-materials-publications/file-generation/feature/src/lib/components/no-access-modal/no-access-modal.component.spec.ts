import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AccessManagerService } from '../../services';
import { NoAccessModalComponent } from './no-access-modal.component';

describe('NoAccessModalComponent', () => {
  let fixture: ComponentFixture<NoAccessModalComponent>;
  let component: NoAccessModalComponent;
  let mepAuthenticateFacade: {
    userEmail: ReturnType<typeof signal<string>>;
    logout: jest.Mock;
  };
  let isAppForbiddenAccessSubject: BehaviorSubject<boolean>;
  let accessManagerService: {
    isAppForbiddenAccess$: BehaviorSubject<boolean>;
  };

  const createComponent = (runChangeDetection = true) => {
    fixture = TestBed.createComponent(NoAccessModalComponent);
    component = fixture.componentInstance;

    if (runChangeDetection) {
      fixture.detectChanges();
    }
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    isAppForbiddenAccessSubject = new BehaviorSubject<boolean>(false);
    mepAuthenticateFacade = {
      userEmail: signal('user@example.com'),
      logout: jest.fn(),
    };
    accessManagerService = {
      isAppForbiddenAccess$: isAppForbiddenAccessSubject,
    };

    await TestBed.configureTestingModule({
      imports: [NoAccessModalComponent],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: AccessManagerService, useValue: accessManagerService },
      ],
    }).compileComponents();
  });

  it('should create when initialized', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should call showModal when forbidden access emits true', () => {
    isAppForbiddenAccessSubject = new BehaviorSubject<boolean>(true);
    accessManagerService.isAppForbiddenAccess$ = isAppForbiddenAccessSubject;
    const showModalSpy = jest.spyOn(NoAccessModalComponent.prototype, 'showModal');

    createComponent();

    expect(showModalSpy).toHaveBeenCalledTimes(1);

    showModalSpy.mockRestore();
  });

  it('should not call showModal when forbidden access emits false', () => {
    const showModalSpy = jest.spyOn(NoAccessModalComponent.prototype, 'showModal');

    createComponent();

    expect(showModalSpy).not.toHaveBeenCalled();

    showModalSpy.mockRestore();
  });

  it('should call logout', () => {
    createComponent();

    component.logOut();

    expect(mepAuthenticateFacade.logout).toHaveBeenCalledTimes(1);
  });

  it('should prevent default when escape is pressed', () => {
    createComponent(false);
    const event = {
      preventDefault: jest.fn(),
    } as unknown as Event;

    component.onEscape(event);

    expect(event.preventDefault).toHaveBeenCalledTimes(1);
  });

  it('should return without throwing when modalElement is not set', () => {
    createComponent(false);

    expect(() => component.showModal()).not.toThrow();
  });

  it('should call dialog showModal when modalElement exists', () => {
    createComponent();

    const showModalSpy = jest.fn();
    Object.defineProperty(component, 'modalElement', {
      configurable: true,
      get: () => ({
        nativeElement: {
          firstElementChild: {
            showModal: showModalSpy,
          },
        },
      }),
    });

    component.showModal();

    expect(showModalSpy).toHaveBeenCalledTimes(1);
  });
});
