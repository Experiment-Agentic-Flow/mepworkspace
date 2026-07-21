jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-modal',
    standalone: true,
    template: '',
  })
  class ModusWcModal {
    @Input() backdrop?: 'default' | 'static';
    @Input() customClass?: string;
    @Input() fullscreen = false;
    @Input() modalId?: string;
    @Input() position?: 'bottom' | 'center' | 'top';
    @Input() showClose = true;
    @Input() showFullscreenToggle = false;

    // eslint-disable-next-line @angular-eslint/no-output-native
    @Output() close = new EventEmitter<void>();
  }

  return { ModusWcModal };
});

import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcModal } from './fabui-modus-wc-modal.component';

describe('FabuiModusWcModal (browser)', () => {
  let fixture: ComponentFixture<FabuiModusWcModal>;
  let component: FabuiModusWcModal;
  let dialog: HTMLDialogElement;
  let rafSpy: jest.Mock | jest.SpyInstance | null = null;
  let originalRaf: typeof window.requestAnimationFrame | undefined;

  function patchDialogMocks(target: HTMLDialogElement): void {
    Object.defineProperty(target, 'open', { value: false, writable: true });

    target.showModal = jest.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });

    target.close = jest.fn(function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    });
  }

  function createDialog(modalId: string): HTMLDialogElement {
    const dialogEl = document.createElement('dialog') as HTMLDialogElement;
    dialogEl.id = modalId;
    patchDialogMocks(dialogEl);
    document.body.appendChild(dialogEl);
    return dialogEl;
  }

  function installRafMock(): void {
    originalRaf = window.requestAnimationFrame;
    if (originalRaf) {
      rafSpy = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
        callback(0);
        return 0;
      });
      return;
    }

    rafSpy = jest.fn((callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    window.requestAnimationFrame = rafSpy as unknown as typeof window.requestAnimationFrame;
  }

  function restoreRafMock(): void {
    if (rafSpy && 'mockRestore' in rafSpy) {
      (rafSpy as jest.SpyInstance).mockRestore();
    } else if (originalRaf) {
      window.requestAnimationFrame = originalRaf;
    } else if (window.requestAnimationFrame) {
      delete (window as any).requestAnimationFrame;
    }

    rafSpy = null;
    originalRaf = undefined;
  }

  async function setup(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcModal],
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcModal);
    component = fixture.componentInstance;
    fixture.detectChanges();

    dialog = createDialog(component.modalId());
  }

  function resetBodyAndCounter(): void {
    document.body.style.overflow = '';
    (FabuiModusWcModal as any).openModalCount = 0;
  }

  beforeEach(async () => {
    installRafMock();
    resetBodyAndCounter();
    await setup();
  });

  afterEach(() => {
    fixture.destroy();
    dialog?.remove();
    resetBodyAndCounter();
    restoreRafMock();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should open the dialog and emit modalShow when visible becomes true', () => {
    const showSpy = jest.spyOn(component.modalShow, 'emit');

    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();

    expect(dialog.showModal).toHaveBeenCalled();
    expect(showSpy).toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should avoid reopening when the dialog is already open', () => {
    dialog.open = true;
    (dialog.showModal as jest.Mock).mockClear();

    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();

    expect(dialog.showModal).not.toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should open when toggle is called while closed', () => {
    dialog.open = false;
    (dialog.showModal as jest.Mock).mockClear();

    component.toggle();

    expect(dialog.showModal).toHaveBeenCalled();
  });

  it('should emit a close result when the native close event fires', () => {
    const closeSpy = jest.spyOn(component.modalClose, 'emit');
    const resultSpy = jest.spyOn(component.modalResult, 'emit');

    component.onNativeClose();

    expect(resultSpy).toHaveBeenCalledWith({ action: 'close' });
    expect(closeSpy).toHaveBeenCalled();
  });

  it('should close when toggle is called while open', () => {
    dialog.open = true;
    (dialog.close as jest.Mock).mockClear();

    component.toggle();

    expect(dialog.close).toHaveBeenCalled();
  });

  it('should close and emit a close result when visible becomes false', () => {
    const closeSpy = jest.spyOn(component.modalClose, 'emit');
    const resultSpy = jest.spyOn(component.modalResult, 'emit');

    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();

    (dialog.close as jest.Mock).mockClear();
    fixture.componentRef.setInput('visible', false);
    fixture.detectChanges();

    expect(dialog.close).toHaveBeenCalled();

    expect(resultSpy).toHaveBeenCalledWith({ action: 'close' });
    expect(closeSpy).toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('');
  });

  it('should emit a confirm result payload and close', () => {
    const resultSpy = jest.spyOn(component.modalResult, 'emit');
    const closeSpy = jest.spyOn(component.modalClose, 'emit');

    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();

    component.confirm({ accepted: true });

    expect(dialog.close).toHaveBeenCalled();

    expect(resultSpy).toHaveBeenCalledWith({ action: 'confirm', data: { accepted: true } });
    expect(closeSpy).toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('');
  });

  it('should emit a cancel result payload and close', () => {
    const resultSpy = jest.spyOn(component.modalResult, 'emit');

    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();

    component.cancel({ reason: 'user' });

    expect(dialog.close).toHaveBeenCalled();

    expect(resultSpy).toHaveBeenCalledWith({ action: 'cancel', data: { reason: 'user' } });
    expect(document.body.style.overflow).toBe('');
  });

  it('should keep scroll lock active until the last modal closes', () => {
    const secondFixture = TestBed.createComponent(FabuiModusWcModal);
    const secondComponent = secondFixture.componentInstance;
    secondFixture.detectChanges();
    const secondDialog = createDialog(secondComponent.modalId());

    component.show();
    secondComponent.show();

    expect(document.body.style.overflow).toBe('hidden');

    component.hide();

    expect(document.body.style.overflow).toBe('hidden');

    secondComponent.hide();

    expect(document.body.style.overflow).toBe('');

    secondFixture.destroy();
    secondDialog.remove();
  });

  it('should ignore repeated open state updates', () => {
    const counterBefore = (FabuiModusWcModal as any).openModalCount;

    (component as any).setOpenState(true);
    const counterAfterFirst = (FabuiModusWcModal as any).openModalCount;

    (component as any).setOpenState(true);
    const counterAfterSecond = (FabuiModusWcModal as any).openModalCount;

    expect(counterAfterFirst).toBe(counterBefore + 1);
    expect(counterAfterSecond).toBe(counterAfterFirst);

    (component as any).setOpenState(false);
  });

  it('should retry when the dialog is missing', () => {
    dialog.remove();
    const requestSpy = rafSpy as jest.Mock;

    (component as any).applyDialogState(1);
    (component as any).requestOpen(1);

    expect(requestSpy).toHaveBeenCalled();
  });
});

describe('FabuiModusWcModal (server)', () => {
  let fixture: ComponentFixture<FabuiModusWcModal>;
  let component: FabuiModusWcModal;
  let dialog: HTMLDialogElement;

  function patchDialogMocks(target: HTMLDialogElement): void {
    Object.defineProperty(target, 'open', { value: false, writable: true });
    target.showModal = jest.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });
    target.close = jest.fn(function (this: HTMLDialogElement) {
      this.open = false;
    });
  }

  function createDialog(modalId: string): HTMLDialogElement {
    const dialogEl = document.createElement('dialog') as HTMLDialogElement;
    dialogEl.id = modalId;
    patchDialogMocks(dialogEl);
    document.body.appendChild(dialogEl);
    return dialogEl;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcModal],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcModal);
    component = fixture.componentInstance;
    fixture.detectChanges();

    dialog = createDialog(component.modalId());
    document.body.style.overflow = '';
    (FabuiModusWcModal as any).openModalCount = 0;
  });

  afterEach(() => {
    fixture.destroy();
    dialog.remove();
    document.body.style.overflow = '';
    (FabuiModusWcModal as any).openModalCount = 0;
  });

  it('should no-op when not running in the browser', () => {
    component.show();
    component.hide();
    component.confirm({ accepted: true });
    component.cancel({ reason: 'user' });
    component.toggle();

    expect(dialog.showModal).not.toHaveBeenCalled();
    expect(dialog.close).not.toHaveBeenCalled();
    expect(document.body.style.overflow).toBe('');
  });

  it('should skip scroll lock updates when not in the browser', () => {
    (component as any).updateBodyScrollLock(true);
    (component as any).updateBodyScrollLock(false);

    expect(document.body.style.overflow).toBe('');
  });
});
