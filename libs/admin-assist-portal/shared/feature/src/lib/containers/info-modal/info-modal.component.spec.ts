import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfoModalComponent } from './info-modal.component';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, SimpleChange } from '@angular/core';
import { MockService } from 'ng-mocks';

describe('InfoModalComponent', () => {
  let component: InfoModalComponent;
  let fixture: ComponentFixture<InfoModalComponent>;
  let sharedApiServiceStub: Partial<SharedApiService>;

  const createInfoModal = (overrides: Partial<InfoModal> = {}): InfoModal => ({
    id: 'infoModal',
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    primaryBtnText: 'Confirm',
    secondaryBtnText: 'Cancel',
    width: '475',
    useEvents: true,
    ...overrides,
  });

  const createDialog = (id = 'infoModal'): HTMLDialogElement => {
    const dialog = document.createElement('dialog') as HTMLDialogElement;
    dialog.id = id;
    dialog.showModal = jest.fn();
    dialog.close = jest.fn();
    document.body.appendChild(dialog);
    return dialog;
  };

  const createModalElement = (id = 'infoModal'): HTMLElement => {
    const el = document.createElement('modus-wc-modal') as any;
    el.setAttribute('modal-id', id);
    el.componentOnReady = jest.fn().mockResolvedValue(undefined);
    document.body.appendChild(el);
    return el;
  };

  const triggerNgOnChanges = (infoModal: InfoModal | undefined, previousValue: InfoModal | undefined = undefined) => {
    component.infoModal = infoModal;
    component.ngOnChanges({
      infoModal: new SimpleChange(previousValue, infoModal, previousValue === undefined),
    });
  };

  beforeEach(() => {
    jest.resetAllMocks();
    sharedApiServiceStub = {
      onSubmit: jest.fn(),
      onCancel: jest.fn(),
      resetModal: jest.fn(),
    } as Partial<SharedApiService>;

    TestBed.configureTestingModule({
      declarations: [InfoModalComponent],
      providers: [{ provide: SharedApiService, useValue: sharedApiServiceStub }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.querySelectorAll('dialog, modus-wc-modal').forEach((el) => el.remove());
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should not open modal when infoModal is undefined', async () => {
      const dialog = createDialog();
      await triggerNgOnChanges(undefined);
      await fixture.whenStable();

      expect(dialog.showModal).not.toHaveBeenCalled();
    });

    it('should call componentOnReady and showModal when infoModal is set', async () => {
      const infoModal = createInfoModal();
      createModalElement(infoModal.id);
      const dialog = createDialog(infoModal.id);

      await triggerNgOnChanges(infoModal);
      await fixture.whenStable();

      expect(dialog.showModal).toHaveBeenCalled();
    });

    it('should add a close event listener on the dialog', async () => {
      const infoModal = createInfoModal();
      createModalElement(infoModal.id);
      const dialog = createDialog(infoModal.id);
      const addEventListenerSpy = jest.spyOn(dialog, 'addEventListener');

      component.infoModal = infoModal;
      await component.ngOnChanges({ infoModal: new SimpleChange(undefined, infoModal, true) });

      expect(addEventListenerSpy).toHaveBeenCalledWith('close', expect.any(Function), { once: true });
    });

    it('should invoke onDialogClose when the close event fires on the dialog', async () => {
      const infoModal = createInfoModal({ useEvents: true });
      createModalElement(infoModal.id);
      const dialog = createDialog(infoModal.id);

      component.infoModal = infoModal;
      component['submitted'] = true;
      await component.ngOnChanges({ infoModal: new SimpleChange(undefined, infoModal, true) });

      dialog.dispatchEvent(new Event('close'));

      expect(sharedApiServiceStub.onSubmit).toHaveBeenCalled();
    });
  });

  describe('primaryBtnClick', () => {
    it('should set submitted to true and close the dialog', () => {
      const infoModal = createInfoModal();
      component.infoModal = infoModal;
      const dialog = createDialog(infoModal.id);

      component.primaryBtnClick();

      expect(component['submitted']).toBe(true);
      expect(dialog.close).toHaveBeenCalled();
    });
  });

  describe('secondaryBtnClick', () => {
    it('should set submitted to false and close the dialog', () => {
      const infoModal = createInfoModal();
      component.infoModal = infoModal;
      const dialog = createDialog(infoModal.id);

      component.secondaryBtnClick();

      expect(component['submitted']).toBe(false);
      expect(dialog.close).toHaveBeenCalled();
    });
  });

  describe('onDialogClose', () => {
    it('should call onSubmit when useEvents is true and submitted is true', () => {
      component.infoModal = createInfoModal({ useEvents: true });
      component['submitted'] = true;

      component['onDialogClose']();

      expect(sharedApiServiceStub.onSubmit).toHaveBeenCalled();
      expect(component['submitted']).toBe(false);
    });

    it('should call onCancel when useEvents is true and submitted is false', () => {
      component.infoModal = createInfoModal({ useEvents: true });
      component['submitted'] = false;

      component['onDialogClose']();

      expect(sharedApiServiceStub.onCancel).toHaveBeenCalled();
    });

    it('should call resetModal when useEvents is false', () => {
      component.infoModal = createInfoModal({ useEvents: false });
      component['submitted'] = true;

      component['onDialogClose']();

      expect(sharedApiServiceStub.resetModal).toHaveBeenCalled();
      expect(sharedApiServiceStub.onSubmit).not.toHaveBeenCalled();
      expect(sharedApiServiceStub.onCancel).not.toHaveBeenCalled();
    });

    it('should call resetModal when infoModal is undefined', () => {
      component.infoModal = undefined;

      component['onDialogClose']();

      expect(sharedApiServiceStub.resetModal).toHaveBeenCalled();
    });
  });
});
