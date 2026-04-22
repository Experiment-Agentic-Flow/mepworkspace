import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CancelConfirmationModalComponent } from './cancel-confirmation-modal.component';

describe('CancelConfirmationModalComponent', () => {
  let fixture: ComponentFixture<CancelConfirmationModalComponent>;
  let component: CancelConfirmationModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CancelConfirmationModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CancelConfirmationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close modal and emit canceled state when cancel is called', () => {
    const canceledEmitSpy = jest.spyOn(component.canceled, 'emit');
    component.open.set(true);

    component.cancel(true);

    expect(component.open()).toBe(false);
    expect(canceledEmitSpy).toHaveBeenCalledWith(true);
  });

  it('should return from syncModal when modalElement is not available', () => {
    component.modalElement = undefined as unknown as ElementRef<HTMLElement>;

    expect(() => (component as any).syncModal(true)).not.toThrow();
  });

  it('should return from positionModal when modalElement is not available', () => {
    component.modalElement = undefined as unknown as ElementRef<HTMLElement>;

    expect(() => (component as any).positionModal()).not.toThrow();
  });

  it('should return from positionModal when stickToElement is not provided', () => {
    const querySelector = jest.fn();

    component.modalElement = new ElementRef({
      firstElementChild: { showModal: jest.fn(), close: jest.fn() },
      querySelector,
    } as unknown as HTMLElement);

    fixture.componentRef.setInput('stickToElement', null);

    (component as any).positionModal();

    expect(querySelector).not.toHaveBeenCalled();
  });

  it('should position and open the dialog when open is true', () => {
    const showModal = jest.fn();
    const close = jest.fn();
    const positionModalSpy = jest.spyOn(component as any, 'positionModal');

    component.modalElement = new ElementRef({
      firstElementChild: { showModal, close },
      querySelector: jest.fn(),
    } as unknown as HTMLElement);

    (component as any).syncModal(true);

    expect(positionModalSpy).toHaveBeenCalled();
    expect(showModal).toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it('should close the dialog when open is false', () => {
    const showModal = jest.fn();
    const close = jest.fn();

    component.modalElement = new ElementRef({
      firstElementChild: { showModal, close },
      querySelector: jest.fn(),
    } as unknown as HTMLElement);

    (component as any).syncModal(true);
    (component as any).syncModal(false);

    expect(showModal).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it('should position dialog next to stickToElement when it is provided', () => {
    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true });
    Object.defineProperty(window, 'scrollX', { value: 20, configurable: true });

    const dialogStyles: Partial<CSSStyleDeclaration> = {};
    const dialogElement = { style: dialogStyles } as HTMLElement;
    const dialog = { showModal: jest.fn(), close: jest.fn() };

    component.modalElement = new ElementRef({
      firstElementChild: dialog,
      querySelector: jest.fn().mockReturnValue(dialogElement),
    } as unknown as HTMLElement);

    const stickToElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({
        bottom: 200,
        left: 300,
        width: 50,
      }),
    } as unknown as HTMLElement;

    fixture.componentRef.setInput('stickToElement', stickToElement);

    (component as any).positionModal();

    expect(dialogElement.style.maxWidth).toBe('383px');
    expect(dialogElement.style.position).toBe('absolute');
    expect(dialogElement.style.top).toBe('210px');
    expect(dialogElement.style.left).toBe('-13px');
  });
});
