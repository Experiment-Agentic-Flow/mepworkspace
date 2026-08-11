import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkshopListItemHeaderComponent } from './workshop-list-item-header.component';
import { WorkshopListItemVm } from '@hcworkspace/fabui/settings/models';

const MOCK_WORKSHOP: WorkshopListItemVm = {
  id: 'ws_1',
  name: 'Pipe Shop',
  status: 'active',
  activeLabel: 'Active',
  workAreaCount: 3,
  sortOrder: 1,
};

describe('WorkshopListItemHeaderComponent', () => {
  let fixture: ComponentFixture<WorkshopListItemHeaderComponent>;
  let component: WorkshopListItemHeaderComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WorkshopListItemHeaderComponent],
    });
    fixture = TestBed.createComponent(WorkshopListItemHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workshop', MOCK_WORKSHOP);
    fixture.detectChanges();
  });

  it('renders the workshop name and work-area count when not editing', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Pipe Shop');
    expect(text).toContain('3');
  });

  it('renders the inline rename input with the current draft when editing', () => {
    fixture.componentRef.setInput('editing', true);
    fixture.componentRef.setInput('draftName', 'Pipe Shop (renaming)');
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.workshop-header__name-input');
    expect(input).toBeTruthy();
    expect(input.value).toBe('Pipe Shop (renaming)');
    expect(fixture.nativeElement.textContent).not.toContain('Pipe Shop</span>');
  });

  it('emits draftNameChange on keystrokes in the rename input', () => {
    fixture.componentRef.setInput('editing', true);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.workshop-header__name-input');

    const emitted: string[] = [];
    component.draftNameChange.subscribe((value) => emitted.push(value));

    input.value = 'New Name';
    input.dispatchEvent(new Event('input'));

    expect(emitted).toEqual(['New Name']);
  });

  it('emits renameCommit on Enter and renameCancel on Escape', () => {
    fixture.componentRef.setInput('editing', true);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.workshop-header__name-input');

    let committed = 0;
    let cancelled = 0;
    component.renameCommit.subscribe(() => committed++);
    component.renameCancel.subscribe(() => cancelled++);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(committed).toBe(1);
    expect(cancelled).toBe(1);
  });

  it('emits editStart when the rename icon button is clicked', () => {
    let started = 0;
    component.editStart.subscribe(() => started++);

    const renameButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Rename Pipe Shop"]');
    renameButton.dispatchEvent(new CustomEvent('buttonClick'));

    expect(started).toBe(1);
  });

  it('emits deleteWorkshop when the delete icon button is clicked', () => {
    let deleted = 0;
    component.deleteWorkshop.subscribe(() => deleted++);

    const deleteButton: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Delete Pipe Shop"]');
    deleteButton.dispatchEvent(new CustomEvent('buttonClick'));

    expect(deleted).toBe(1);
  });

  it('emits activeToggle with the new checked state from a CustomEvent detail', () => {
    let toggled: boolean | null = null;
    component.activeToggle.subscribe((value) => (toggled = value));

    const toggleElement: HTMLElement = fixture.nativeElement.querySelector('modus-wc-switch');
    toggleElement.dispatchEvent(new CustomEvent('inputChange', { detail: false }));

    expect(toggled).toBe(false);
  });

  it('extracts a plain DOM Event target.checked for the active toggle (non-CustomEvent path)', () => {
    let toggled: boolean | null = null;
    component.activeToggle.subscribe((value) => (toggled = value));

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    const plainEvent = new Event('inputChange');
    Object.defineProperty(plainEvent, 'target', { value: checkbox });

    (component as unknown as { onActiveToggle: (e: Event) => void }).onActiveToggle(plainEvent);

    expect(toggled).toBe(true);
  });

  it('falls back to false when a plain toggle Event has no target', () => {
    let toggled: boolean | null = null;
    component.activeToggle.subscribe((value) => (toggled = value));

    const plainEvent = new Event('inputChange');
    Object.defineProperty(plainEvent, 'target', { value: null });

    (component as unknown as { onActiveToggle: (e: Event) => void }).onActiveToggle(plainEvent);

    expect(toggled).toBe(false);
  });

  it("falls back to '' when the rename input's input event has no target", () => {
    const emitted: string[] = [];
    component.draftNameChange.subscribe((value) => emitted.push(value));

    const plainEvent = new Event('input');
    Object.defineProperty(plainEvent, 'target', { value: null });

    (component as unknown as { onDraftInput: (e: Event) => void }).onDraftInput(plainEvent);

    expect(emitted).toEqual(['']);
  });

  it('renders inactive state label and switch value for an inactive workshop', () => {
    fixture.componentRef.setInput('workshop', {
      ...MOCK_WORKSHOP,
      status: 'inactive',
      activeLabel: 'Inactive',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Inactive');
  });

  it('disables the rename and delete buttons when disabled() is true', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    // modus-wc-button reflects [disabled] as a DOM PROPERTY on the custom element, not an HTML
    // attribute, so getAttribute('disabled') would read null even when correctly disabled.
    const renameButton = fixture.nativeElement.querySelector('[aria-label="Rename Pipe Shop"]') as unknown as {
      disabled: boolean;
    };
    const deleteButton = fixture.nativeElement.querySelector('[aria-label="Delete Pipe Shop"]') as unknown as {
      disabled: boolean;
    };
    expect(renameButton.disabled).toBe(true);
    expect(deleteButton.disabled).toBe(true);
  });
});
