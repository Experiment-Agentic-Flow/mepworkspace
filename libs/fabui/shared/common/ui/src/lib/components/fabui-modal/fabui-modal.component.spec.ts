import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FabuiModalComponent } from './fabui-modal.component';

describe('FabuiModalComponent', () => {
  let fixture: ComponentFixture<FabuiModalComponent>;
  let component: FabuiModalComponent;
  let dialog: HTMLDialogElement;

  function patchDialogMocks(target: HTMLDialogElement): void {
    Object.defineProperty(target, 'open', { value: false, writable: true });
    (target as any).returnValue = '';

    target.showModal = jest.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });

    target.show = jest.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });

    target.close = jest.fn(function (this: HTMLDialogElement, returnValue?: string) {
      this.open = false;
      if (returnValue !== undefined) {
        (this as any).returnValue = returnValue;
      }
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    patchDialogMocks(dialog);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the dialog in modal mode when openDialog is called', () => {
    const openedSpy = jest.spyOn(component.opened, 'emit');
    const openChangeSpy = jest.spyOn(component.openChange, 'emit');

    component.openDialog();

    expect(dialog.showModal).toHaveBeenCalled();
    expect(openedSpy).toHaveBeenCalled();
    expect(openChangeSpy).toHaveBeenCalledWith(true);
  });

  it('opens the dialog in non-modal mode when configured', () => {
    fixture.componentRef.setInput('mode', 'non-modal');
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(dialog.show).toHaveBeenCalled();
  });

  it('closes the dialog on backdrop click when enabled', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const event = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: dialog });

    component.onBackdropClick(event);

    expect(dialog.close).toHaveBeenCalled();
  });

  it('does not close when backdrop click is not on the dialog', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const event = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: document.createElement('div') });

    component.onBackdropClick(event);

    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('emits backdropClick without closing when closeOnBackdrop is false', () => {
    fixture.componentRef.setInput('closeOnBackdrop', false);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const backdropSpy = jest.spyOn(component.backdropClick, 'emit');
    const event = new MouseEvent('click');
    Object.defineProperty(event, 'target', { value: dialog });

    component.onBackdropClick(event);

    expect(backdropSpy).toHaveBeenCalled();
    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('prevents cancel when closeOnEsc is false', () => {
    fixture.componentRef.setInput('closeOnEsc', false);
    fixture.detectChanges();

    const canceledSpy = jest.spyOn(component.canceled, 'emit');
    const event = new Event('cancel');
    const preventDefault = jest.spyOn(event, 'preventDefault');

    component.onDialogCancel(event);

    expect(preventDefault).toHaveBeenCalled();
    expect(canceledSpy).not.toHaveBeenCalled();
  });

  it('emits canceled when closeOnEsc is true', () => {
    fixture.componentRef.setInput('closeOnEsc', true);
    fixture.detectChanges();

    const canceledSpy = jest.spyOn(component.canceled, 'emit');
    const event = new Event('cancel');

    component.onDialogCancel(event);

    expect(canceledSpy).toHaveBeenCalled();
  });

  it('does not close when closeDialog is called while closed', () => {
    component.closeDialog();

    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('closes with returnValue input when provided', () => {
    fixture.componentRef.setInput('returnValue', 'confirmed');
    fixture.detectChanges();

    dialog.open = true;
    component.closeDialog();

    expect(dialog.close).toHaveBeenCalledWith('confirmed');
  });

  it('closes without a return value when none is provided', () => {
    fixture.componentRef.setInput('returnValue', undefined);
    fixture.detectChanges();

    dialog.open = true;
    (dialog.close as jest.Mock).mockClear();
    component.closeDialog();

    expect(dialog.close).toHaveBeenCalledWith();
  });

  it('closes with the explicit value when provided', () => {
    fixture.componentRef.setInput('returnValue', 'confirmed');
    fixture.detectChanges();

    dialog.open = true;
    component.closeDialog('override');

    expect(dialog.close).toHaveBeenCalledWith('override');
  });

  it('closes when open input is set to false', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();

    expect(dialog.close).toHaveBeenCalled();
  });

  it('emits closed and openChange on dialog close', () => {
    const closedSpy = jest.spyOn(component.closed, 'emit');
    const openChangeSpy = jest.spyOn(component.openChange, 'emit');

    (dialog as any).returnValue = 'done';
    const event = new Event('close');
    Object.defineProperty(event, 'currentTarget', { value: dialog });

    component.onDialogClose(event);

    expect(closedSpy).toHaveBeenCalledWith('done');
    expect(openChangeSpy).toHaveBeenCalledWith(false);
  });

  it('emits undefined when dialog returnValue is empty', () => {
    const closedSpy = jest.spyOn(component.closed, 'emit');

    (dialog as any).returnValue = '';
    const event = new Event('close');
    Object.defineProperty(event, 'currentTarget', { value: dialog });

    component.onDialogClose(event);

    expect(closedSpy).toHaveBeenCalledWith(undefined);
  });

  it('emits undefined when dialog close event has no target', () => {
    const closedSpy = jest.spyOn(component.closed, 'emit');

    const event = new Event('close');
    Object.defineProperty(event, 'currentTarget', { value: null });

    component.onDialogClose(event);

    expect(closedSpy).toHaveBeenCalledWith(undefined);
  });

  it('opens when toggleDialog is called while closed', () => {
    dialog.open = false;
    (dialog.showModal as jest.Mock).mockClear();

    component.toggleDialog();

    expect(dialog.showModal).toHaveBeenCalled();
  });

  it('closes when toggleDialog is called while open', () => {
    dialog.open = true;
    (dialog.close as jest.Mock).mockClear();

    component.toggleDialog();

    expect(dialog.close).toHaveBeenCalled();
  });

  it('does not reopen when already open', () => {
    dialog.open = true;
    (dialog.showModal as jest.Mock).mockClear();

    component.openDialog();

    expect(dialog.showModal).not.toHaveBeenCalled();
  });

  it('does nothing when dialog reference is missing', () => {
    (component as any).dialogRef = undefined;

    const openedSpy = jest.spyOn(component.opened, 'emit');
    const openChangeSpy = jest.spyOn(component.openChange, 'emit');
    const backdropSpy = jest.spyOn(component.backdropClick, 'emit');

    component.openDialog();
    component.closeDialog();
    component.toggleDialog();
    component.onBackdropClick(new MouseEvent('click'));
    (component as any).applyOpenState(true);

    expect(openedSpy).not.toHaveBeenCalled();
    expect(openChangeSpy).not.toHaveBeenCalled();
    expect(backdropSpy).not.toHaveBeenCalled();
  });
});
