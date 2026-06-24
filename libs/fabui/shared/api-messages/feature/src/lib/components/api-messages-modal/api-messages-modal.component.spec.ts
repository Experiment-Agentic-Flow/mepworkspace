import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesPresenterService } from '../../services/api-messages-presenter.service';
import { ApiMessagesModalComponent } from './api-messages-modal.component';

jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = require('@angular/core');

  @Component({
    selector: 'fabui-modus-wc-button',
    standalone: true,
    template: '',
  })
  class ModusWcButton {}

  return { ModusWcButton };
});

describe('ApiMessagesModalComponent', () => {
  let fixture: ComponentFixture<ApiMessagesModalComponent>;
  let component: ApiMessagesModalComponent;
  let presenter: {
    activeModal: ReturnType<typeof signal<ApiMessage | null>>;
    cancelActive: jest.Mock;
    confirmActive: jest.Mock;
  };

  beforeEach(async () => {
    presenter = {
      activeModal: signal<ApiMessage | null>(null),
      cancelActive: jest.fn(),
      confirmActive: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ApiMessagesModalComponent],
      providers: [{ provide: ApiMessagesPresenterService, useValue: presenter }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  function createComponent(): ApiMessagesModalComponent {
    fixture = TestBed.createComponent(ApiMessagesModalComponent);
    component = fixture.componentInstance;

    const dialog = {
      open: false,
      showModal: jest.fn(function (this: HTMLDialogElement) {
        this.open = true;
      }),
      close: jest.fn(function (this: HTMLDialogElement) {
        this.open = false;
      }),
    } as HTMLDialogElement;

    component.dialogElementRef = {
      nativeElement: dialog,
    } as any;

    fixture.detectChanges();
    return component;
  }

  it('opens the dialog when a modal message is set', () => {
    const dialog = createComponent().dialogElementRef?.nativeElement as HTMLDialogElement;

    presenter.activeModal.set({
      id: 'modal-1',
      kind: 'warning',
      message: 'Heads up',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
      },
    });
    fixture.detectChanges();

    expect(dialog.showModal).toHaveBeenCalled();
  });

  it('closes the dialog when modal is cleared', () => {
    const dialog = createComponent().dialogElementRef?.nativeElement as HTMLDialogElement;

    presenter.activeModal.set({
      id: 'modal-1',
      kind: 'warning',
      message: 'Heads up',
      createdAt: 1,
      source: 'app',
      options: {
        delivery: 'modal',
      },
    });
    fixture.detectChanges();

    presenter.activeModal.set(null);
    fixture.detectChanges();

    expect(dialog.close).toHaveBeenCalled();
  });

  it('calls cancelActive when backdrop is clicked', () => {
    const dialog = createComponent().dialogElementRef?.nativeElement as HTMLDialogElement;
    const event = new MouseEvent('click');

    Object.defineProperty(event, 'target', { value: dialog });

    component.onDialogClick(event);

    expect(presenter.cancelActive).toHaveBeenCalled();
  });
});
