import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationModalComponent } from './confirmation-modal.component';

describe('ConfirmationModalComponent', () => {
  let fixture: ComponentFixture<ConfirmationModalComponent>;
  let component: ConfirmationModalComponent;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [ConfirmationModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close modal and emit true when confirm is called with true', () => {
    const confirmedEmitSpy = jest.spyOn(component.confirmed, 'emit');
    component.open.set(true);

    component.confirm(true);

    expect(component.open()).toBe(false);
    expect(confirmedEmitSpy).toHaveBeenCalledWith(true);
  });

  it('should close modal and emit false when confirm is called with false', () => {
    const confirmedEmitSpy = jest.spyOn(component.confirmed, 'emit');
    component.open.set(true);

    component.confirm(false);

    expect(component.open()).toBe(false);
    expect(confirmedEmitSpy).toHaveBeenCalledWith(false);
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
    const dialogStyles: Partial<CSSStyleDeclaration> = {};
    const dialogElement = {
      style: dialogStyles,
      getBoundingClientRect: jest.fn().mockReturnValue({ bottom: 300, height: 100 }),
    } as unknown as HTMLElement;
    const dialog = { showModal: jest.fn(), close: jest.fn() };

    component.modalElement = new ElementRef({
      firstElementChild: dialog,
      querySelector: jest.fn().mockReturnValue(dialogElement),
    } as unknown as HTMLElement);

    const stickToElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({
        bottom: 200,
        right: 350,
      }),
    } as unknown as HTMLElement;

    fixture.componentRef.setInput('stickToElement', stickToElement);

    (component as any).positionModal();

    expect(dialogElement.style.maxWidth).toBe('383px');
    expect(dialogElement.style.position).toBe('absolute');
    expect(dialogElement.style.top).toBe('200px');
    expect(dialogElement.style.left).toBe('-33px');
  });

  it('should flip dialog above stickToElement when it overflows viewport bottom', () => {
    const dialogStyles: Partial<CSSStyleDeclaration> = {};
    const dialogElement = {
      style: dialogStyles,
      getBoundingClientRect: jest.fn().mockReturnValue({ bottom: window.innerHeight + 100, height: 150 }),
    } as unknown as HTMLElement;
    const dialog = { showModal: jest.fn(), close: jest.fn() };

    component.modalElement = new ElementRef({
      firstElementChild: dialog,
      querySelector: jest.fn().mockReturnValue(dialogElement),
    } as unknown as HTMLElement);

    const stickToElement = {
      getBoundingClientRect: jest.fn().mockReturnValue({
        bottom: 400,
        right: 350,
        top: 350,
      }),
    } as unknown as HTMLElement;

    fixture.componentRef.setInput('stickToElement', stickToElement);

    (component as any).positionModal();

    expect(dialogElement.style.top).toBe('200px');
  });
});
