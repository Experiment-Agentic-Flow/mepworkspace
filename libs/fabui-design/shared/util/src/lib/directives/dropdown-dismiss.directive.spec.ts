import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DropdownDismissDirective } from './dropdown-dismiss.directive';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [DropdownDismissDirective],
  template: `
    <div [fabDropdownDismiss]="open" (dismissed)="onDismiss()">
      <button type="button" class="trigger">Toggle</button>
      <div class="menu">Menu</div>
    </div>
    <button type="button" class="outside">Outside</button>
  `,
})
class TestHostComponent {
  open = false;
  dismissedCount = 0;

  onDismiss(): void {
    this.dismissedCount++;
  }
}

describe('DropdownDismissDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let directive: DropdownDismissDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    directive = fixture.debugElement
      .query(By.directive(DropdownDismissDirective))
      .injector.get(DropdownDismissDirective);
  });

  function buildComposedPath(target: EventTarget): EventTarget[] {
    const path: EventTarget[] = [];
    let node: Node | null = target as Node;
    while (node) {
      path.push(node);
      node = node.parentNode;
    }
    path.push(document, window);
    return path;
  }

  function simulatePointerDown(target: EventTarget, trusted = true): void {
    const event = {
      isTrusted: trusted,
      composedPath: () => buildComposedPath(target),
    } as unknown as Event;

    (directive as unknown as { onPointerDown: (ev: Event) => void }).onPointerDown(event);
  }

  function dispatchEscape(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }

  it('does not dismiss when closed and pointerdown occurs outside', () => {
    const outside = fixture.nativeElement.querySelector('.outside') as HTMLButtonElement;

    simulatePointerDown(outside);

    expect(host.dismissedCount).toBe(0);
  });

  it('dismisses when open and pointerdown occurs outside', () => {
    host.open = true;
    fixture.detectChanges();
    const outside = fixture.nativeElement.querySelector('.outside') as HTMLButtonElement;

    simulatePointerDown(outside);

    expect(host.dismissedCount).toBe(1);
  });

  it('does not dismiss when open and pointerdown occurs inside host', () => {
    host.open = true;
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('.trigger') as HTMLButtonElement;

    simulatePointerDown(trigger);

    expect(host.dismissedCount).toBe(0);
  });

  it('dismisses on Escape when open', () => {
    host.open = true;
    fixture.detectChanges();

    dispatchEscape();

    expect(host.dismissedCount).toBe(1);
  });

  it('does not dismiss on Escape when closed', () => {
    dispatchEscape();

    expect(host.dismissedCount).toBe(0);
  });

  it('ignores untrusted pointerdown events when open', () => {
    host.open = true;
    fixture.detectChanges();
    const outside = fixture.nativeElement.querySelector('.outside') as HTMLButtonElement;

    simulatePointerDown(outside, false);

    expect(host.dismissedCount).toBe(0);
  });
});
