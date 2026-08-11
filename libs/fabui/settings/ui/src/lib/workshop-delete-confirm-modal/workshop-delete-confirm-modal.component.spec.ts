import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
import { WorkshopDeleteConfirmModalComponent } from './workshop-delete-confirm-modal.component';

describe('WorkshopDeleteConfirmModalComponent', () => {
  let fixture: ComponentFixture<WorkshopDeleteConfirmModalComponent>;
  let component: WorkshopDeleteConfirmModalComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WorkshopDeleteConfirmModalComponent],
    });
    fixture = TestBed.createComponent(WorkshopDeleteConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('workshopName', 'Pipe Shop');
    fixture.componentRef.setInput('workAreaCount', 2);
    fixture.detectChanges();
  });

  it('displays the title "Delete Shop" and a message stating 2 work areas will be removed', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Delete Shop');
    expect(text).toContain('Pipe Shop');
    expect(text).toContain('2 work areas');
  });

  it('passes isOpen() through to the underlying modal shell as visible', () => {
    const modal = fixture.debugElement.query((debug) => debug.componentInstance instanceof FabuiModusWcModal);
    expect(modal.componentInstance.visible()).toBe(true);

    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    expect(modal.componentInstance.visible()).toBe(false);
  });

  it('singularizes the impact message for exactly one work area', () => {
    fixture.componentRef.setInput('workAreaCount', 1);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('1 work area,');
    expect(fixture.nativeElement.textContent).not.toContain('1 work areas');
  });

  it('states zero work areas when the workshop has none', () => {
    fixture.componentRef.setInput('workAreaCount', 0);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('0 work areas');
  });

  it('emits delete when the Delete button is clicked', () => {
    let deleted = 0;
    component.delete.subscribe(() => deleted++);

    const deleteButton: HTMLElement | null = fixture.nativeElement.querySelector('modus-wc-button[color="danger"]');
    deleteButton?.dispatchEvent(new CustomEvent('buttonClick'));

    expect(deleted).toBe(1);
  });

  it('emits cancel when the Cancel button is clicked', () => {
    let cancelled = 0;
    component.cancel.subscribe(() => cancelled++);

    const cancelButton: HTMLElement | null = fixture.nativeElement.querySelector('modus-wc-button[color="secondary"]');
    cancelButton?.dispatchEvent(new CustomEvent('buttonClick'));

    expect(cancelled).toBe(1);
  });

  it('emits cancel when the modal shell closes itself (Esc / backdrop)', () => {
    let cancelled = 0;
    component.cancel.subscribe(() => cancelled++);

    const modal: HTMLElement = fixture.nativeElement.querySelector('fabui-modus-wc-modal');
    modal.dispatchEvent(new CustomEvent('modalClose'));

    expect(cancelled).toBe(1);
  });
});
