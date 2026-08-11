import { TestBed } from '@angular/core/testing';
import { WorkshopListSandboxPageComponent } from './workshop-list-sandbox-page.component';

// Do NOT also pass provideWorkshopListSandboxMock() here — the component self-provides it via its
// own `providers` array, and omitting it here means this spec exercises the same wiring the route
// does (see fab-sandbox-container SKILL.md).
describe('WorkshopListSandboxPageComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [WorkshopListSandboxPageComponent] });
  });

  it('renders the typical fixture workshops through the mock data port', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Pipe Shop');
    expect(text).toContain('Duct Shop');
    expect(text).toContain('Plate Shop');
  });

  it('shows the empty state after switching to the empty scenario', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    (component as unknown as { setScenario: (id: 'empty') => void }).setScenario('empty');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No workshops configured.');
  });

  it('opens inline rename, commits a new name through the port, and closes editing', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('fabui-workshop-list-item-header');
    const renameButton: HTMLElement = header.querySelector('[aria-label="Rename Pipe Shop"]');
    renameButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    const input: HTMLInputElement = header.querySelector('.workshop-header__name-input');
    expect(input).toBeTruthy();

    input.value = 'Copper Pipe Shop';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Copper Pipe Shop');
    expect(fixture.nativeElement.querySelector('.workshop-header__name-input')).toBeNull();
  });

  it('opens the delete confirmation dialog — with the correct impact copy — instead of deleting immediately', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const deleteButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Delete Duct Shop"]');
    deleteButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    // Still present — nothing was deleted yet, only the confirmation dialog opened.
    expect(fixture.nativeElement.textContent).toContain('Duct Shop');
    // Duct Shop has 2 work areas in the typical fixture (WORKSHOP_CONFIGURATION_API_CONTRACT.md AC).
    expect(fixture.nativeElement.textContent).toContain('Delete Shop');
    expect(fixture.nativeElement.textContent).toContain('2 work areas');
  });

  it('deletes the workshop through the port once the confirmation dialog is confirmed', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const deleteButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Delete Duct Shop"]');
    deleteButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    const confirmButton: HTMLElement = fixture.nativeElement.querySelector(
      'fabui-workshop-delete-confirm-modal modus-wc-button[color="danger"]'
    );
    confirmButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Duct Shop');
  });

  it('keeps the workshop when the confirmation dialog is cancelled', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const deleteButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Delete Duct Shop"]');
    deleteButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    const cancelButton: HTMLElement = fixture.nativeElement.querySelector(
      'fabui-workshop-delete-confirm-modal modus-wc-button[color="secondary"]'
    );
    cancelButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Duct Shop');
    expect(fixture.nativeElement.querySelector('fabui-workshop-delete-confirm-modal').textContent).not.toContain(
      'Duct Shop'
    );
  });

  it('closes the delete confirmation dialog if the pending workshop disappears from a scenario switch', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const deleteButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Delete Duct Shop"]');
    deleteButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Delete Shop');

    const component = fixture.componentInstance as unknown as { setScenario: (id: string) => void };
    component.setScenario('empty');
    fixture.detectChanges();

    // Duct Shop's id no longer resolves to a workshop in the new scenario — the dialog has nothing
    // left to confirm, so it must not keep showing stale workshop details.
    expect(fixture.nativeElement.querySelector('fabui-workshop-delete-confirm-modal').textContent).not.toContain(
      'Duct Shop'
    );
  });

  it('no-ops a confirm with no pending delete (defensive — unreachable through the rendered UI)', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as { onDeleteConfirm: () => void };
    expect(() => component.onDeleteConfirm()).not.toThrow();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pipe Shop');
    expect(fixture.nativeElement.textContent).toContain('Duct Shop');
    expect(fixture.nativeElement.textContent).toContain('Plate Shop');
  });

  it('switches to the edge-case scenario', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    (component as unknown as { setScenario: (id: 'edge-case') => void }).setScenario('edge-case');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Northeast Regional Fabrication and Assembly Shop No. 3');
  });

  it('cancels an in-progress rename without calling the port', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('fabui-workshop-list-item-header');
    const renameButton: HTMLElement = header.querySelector('[aria-label="Rename Pipe Shop"]');
    renameButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    const input: HTMLInputElement = header.querySelector('.workshop-header__name-input');
    input.value = 'Should not be saved';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pipe Shop');
    expect(fixture.nativeElement.textContent).not.toContain('Should not be saved');
    expect(fixture.nativeElement.querySelector('.workshop-header__name-input')).toBeNull();
  });

  it('does not commit a rename to a blank/whitespace-only name', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('fabui-workshop-list-item-header');
    const renameButton: HTMLElement = header.querySelector('[aria-label="Rename Pipe Shop"]');
    renameButton.dispatchEvent(new CustomEvent('buttonClick'));
    fixture.detectChanges();

    const input: HTMLInputElement = header.querySelector('.workshop-header__name-input');
    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pipe Shop');
  });

  it('toggles the active state of a workshop through the port', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const header = fixture.nativeElement.querySelector('fabui-workshop-list-item-header');
    const toggle: HTMLElement = header.querySelector('modus-wc-switch');
    toggle.dispatchEvent(new CustomEvent('inputChange', { detail: false }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Inactive');
  });

  it('toggles an inactive workshop back to active through the port', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    // Plate Shop starts inactive in the typical fixture.
    const headers = fixture.nativeElement.querySelectorAll('fabui-workshop-list-item-header');
    const plateShopHeader = headers[2];
    const toggle: HTMLElement = plateShopHeader.querySelector('modus-wc-switch');
    toggle.dispatchEvent(new CustomEvent('inputChange', { detail: true }));
    fixture.detectChanges();

    expect(plateShopHeader.textContent).toContain('Active');
  });

  it('switches back to the typical scenario', () => {
    const fixture = TestBed.createComponent(WorkshopListSandboxPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as { setScenario: (id: string) => void };
    component.setScenario('empty');
    fixture.detectChanges();
    component.setScenario('typical');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pipe Shop');
  });
});
