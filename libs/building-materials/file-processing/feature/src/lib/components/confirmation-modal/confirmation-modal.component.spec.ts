import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationModalComponent } from './confirmation-modal.component';

describe('ConfirmationModalComponent', () => {
  let component: ConfirmationModalComponent;
  let fixture: ComponentFixture<ConfirmationModalComponent>;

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

  describe('width input', () => {
    it('should default to 383px', () => {
      expect(component.width()).toBe('383px');
    });

    it('should set --bm-modal-width CSS variable on host element', () => {
      fixture = TestBed.createComponent(ConfirmationModalComponent);
      fixture.componentRef.setInput('width', '480px');
      fixture.detectChanges();

      const hostStyle = (fixture.nativeElement as HTMLElement).style.getPropertyValue('--bm-modal-width');
      expect(hostStyle).toBe('480px');
    });
  });

  describe('confirm()', () => {
    it('should close the dialog and emit true when called with true', () => {
      const mockDialog = { showModal: jest.fn(), close: jest.fn() };
      (component as any).modalElement = () => ({
        nativeElement: { querySelector: jest.fn().mockReturnValue(mockDialog) },
      });
      const confirmedEmitSpy = jest.spyOn(component.confirmed, 'emit');

      component.confirm(true);

      expect(mockDialog.close).toHaveBeenCalled();
      expect(confirmedEmitSpy).toHaveBeenCalledWith(true);
    });

    it('should close the dialog and emit false when called with false', () => {
      const mockDialog = { showModal: jest.fn(), close: jest.fn() };
      (component as any).modalElement = () => ({
        nativeElement: { querySelector: jest.fn().mockReturnValue(mockDialog) },
      });
      const confirmedEmitSpy = jest.spyOn(component.confirmed, 'emit');

      component.confirm(false);

      expect(mockDialog.close).toHaveBeenCalled();
      expect(confirmedEmitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('open()', () => {
    it('should call showModal on the dialog', () => {
      const mockDialog = { showModal: jest.fn(), close: jest.fn() };
      (component as any).modalElement = () => ({
        nativeElement: { querySelector: jest.fn().mockReturnValue(mockDialog) },
      });

      component.open();

      expect(mockDialog.showModal).toHaveBeenCalled();
    });

    it('should not throw when modalElement is not available', () => {
      (component as any).modalElement = () => undefined;

      expect(() => component.open()).not.toThrow();
    });
  });
});
