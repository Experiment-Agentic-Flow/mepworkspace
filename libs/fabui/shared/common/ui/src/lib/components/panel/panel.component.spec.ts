import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { FabuiPanelComponent, FabuiPanelPosition } from './panel.component';
import { DxResizableModule } from 'devextreme-angular';

@Component({
  standalone: true,
  imports: [FabuiPanelComponent, DxResizableModule],
  template: `
    <fabui-panel
      [open]="open()"
      [position]="position()"
      [size]="size()"
      [dock]="dock()"
      [minSize]="minSize()"
      [maxSize]="maxSize()"
      [overrideStyles]="'custom-panel-class'"
      (opened)="onOpened()"
      (closed)="onClosed()"
      (resized)="onResized($event)"
    >
      <div panel-header>Test Header</div>
      <div panel-body>Test Body</div>
      <div panel-footer>Test Footer</div>
    </fabui-panel>
  `,
})
class TestHostComponent {
  open = signal(true);
  position = signal<FabuiPanelPosition>('right');
  size = signal(300);
  dock = signal<'viewport' | 'parent'>('viewport');
  minSize = signal(150);
  maxSize = signal(500);

  openedCount = signal(0);
  closedCount = signal(0);
  resizedValue = signal<{ size: number } | null>(null);

  onOpened(): void {
    this.openedCount.update((count) => count + 1);
  }

  onClosed(): void {
    this.closedCount.update((count) => count + 1);
  }

  onResized(event: { size: number }): void {
    this.resizedValue.set(event);
  }
}

describe('FabuiPanelComponent', () => {
  let hostComponent: TestHostComponent;
  let hostFixture: ComponentFixture<TestHostComponent>;
  let panelComponent: FabuiPanelComponent;

  const setViewportSize = (width: number, height: number): void => {
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: width,
    });

    Object.defineProperty(document.documentElement, 'clientHeight', {
      configurable: true,
      value: height,
    });
  };

  beforeEach(async () => {
    setViewportSize(1280, 900);

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    hostFixture = TestBed.createComponent(TestHostComponent);
    hostComponent = hostFixture.componentInstance;
    hostFixture.detectChanges();

    const panelElement = hostFixture.debugElement.query(By.directive(FabuiPanelComponent));
    panelComponent = panelElement.componentInstance;
  });

  it('should create', () => {
    expect(panelComponent).toBeTruthy();
  });

  it('projects header body and footer content', () => {
    const text = hostFixture.nativeElement.textContent;

    expect(text).toContain('Test Header');
    expect(text).toContain('Test Body');
    expect(text).toContain('Test Footer');
  });

  it('maps each position to the correct resize handle and class', () => {
    const cases: Array<{ position: FabuiPanelPosition; handle: string; className: string }> = [
      { position: 'right', handle: 'left', className: 'fabui-panel-resizable--right' },
      { position: 'left', handle: 'right', className: 'fabui-panel-resizable--left' },
      { position: 'top', handle: 'bottom', className: 'fabui-panel-resizable--top' },
      { position: 'bottom', handle: 'top', className: 'fabui-panel-resizable--bottom' },
    ];

    for (const testCase of cases) {
      hostComponent.position.set(testCase.position);
      hostFixture.detectChanges();

      expect(panelComponent.resizableHandle()).toBe(testCase.handle);
      expect(hostFixture.nativeElement.querySelector(`.${testCase.className}`)).toBeTruthy();
    }
  });

  it('keeps base classes and appends overrideStyles', () => {
    const resizable = hostFixture.nativeElement.querySelector('.dx-resizable') as HTMLElement;

    expect(resizable.classList.contains('fabui-panel-resizable')).toBe(true);
    expect(resizable.classList.contains('fabui-panel-resizable--right')).toBe(true);
    expect(resizable.classList.contains('custom-panel-class')).toBe(true);
  });

  it('emits opened and closed only on transitions, not on first render', () => {
    // No emission on initial render — transition-only contract.
    expect(hostComponent.openedCount()).toBe(0);
    expect(hostComponent.closedCount()).toBe(0);

    hostComponent.open.set(false);
    hostFixture.detectChanges();

    expect(hostComponent.closedCount()).toBe(1);
    expect(hostComponent.openedCount()).toBe(0);

    hostComponent.open.set(true);
    hostFixture.detectChanges();

    expect(hostComponent.openedCount()).toBe(1);
    expect(hostComponent.closedCount()).toBe(1);
  });

  it('emits a clamped horizontal resize value', () => {
    hostComponent.position.set('right');
    hostFixture.detectChanges();

    panelComponent.onResizeEnd({ width: 90 });
    expect(hostComponent.resizedValue()).toEqual({ size: 150 });

    panelComponent.onResizeEnd({ width: 620 });
    expect(hostComponent.resizedValue()).toEqual({ size: 500 });
  });

  it('emits a clamped vertical resize value', () => {
    hostComponent.position.set('top');
    hostFixture.detectChanges();

    panelComponent.onResizeEnd({ height: 120 });
    expect(hostComponent.resizedValue()).toEqual({ size: 150 });

    panelComponent.onResizeEnd({ height: 640 });
    expect(hostComponent.resizedValue()).toEqual({ size: 500 });
  });

  it('calculates parent dock bounds for horizontal and vertical layouts', () => {
    const parentElement = hostFixture.debugElement.query(By.directive(FabuiPanelComponent)).nativeElement
      .parentElement as HTMLElement;
    jest.spyOn(parentElement, 'getBoundingClientRect').mockReturnValue({
      width: 640,
      height: 480,
      top: 0,
      left: 0,
      right: 640,
      bottom: 480,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    hostComponent.dock.set('parent');
    hostComponent.position.set('right');
    hostFixture.detectChanges();

    expect(panelComponent.maxContainerSize()).toBe(640);
    expect(panelComponent.crossAxisSize()).toBe(480);

    hostComponent.position.set('top');
    hostFixture.detectChanges();

    expect(panelComponent.maxContainerSize()).toBe(480);
    expect(panelComponent.crossAxisSize()).toBe(640);
  });

  it('returns fallback parent dock values when there is no parent element', () => {
    const panelElement = hostFixture.debugElement.query(By.directive(FabuiPanelComponent)).nativeElement as HTMLElement;
    Object.defineProperty(panelElement, 'parentElement', {
      configurable: true,
      get: () => null,
    });

    hostComponent.dock.set('parent');
    hostFixture.detectChanges();

    expect(panelComponent.maxContainerSize()).toBe(Infinity);
    expect(panelComponent.crossAxisSize()).toBe(0);
  });

  it('returns fallback values when parent measurements throw', () => {
    const panelElement = hostFixture.debugElement.query(By.directive(FabuiPanelComponent)).nativeElement as HTMLElement;
    Object.defineProperty(panelElement, 'parentElement', {
      configurable: true,
      get: () => {
        throw new Error('measurement failed');
      },
    });

    hostComponent.dock.set('parent');
    hostFixture.detectChanges();

    expect(panelComponent.maxContainerSize()).toBe(Infinity);
    expect(panelComponent.crossAxisSize()).toBe(0);
  });

  it('normalizes invalid min and max inputs', () => {
    hostComponent.minSize.set(-10);
    hostComponent.maxSize.set(-1);
    hostComponent.size.set(320);
    hostFixture.detectChanges();

    expect(panelComponent.effectiveMinSize()).toBe(0);
    expect(panelComponent.effectiveMaxSize()).toBe(Infinity);
    expect(panelComponent.currentSize()).toBe(320);
  });

  it('clamps size and resize events to the upper bound when the bound is below minSize', () => {
    // Drive a tight upper bound reactively: maxSize=80 < minSize=150.
    // This exercises the same code path as a viewport smaller than minSize.
    hostComponent.maxSize.set(80);
    hostComponent.size.set(300);
    hostFixture.detectChanges();

    // Container bound wins — boundedMaxSize must NOT be promoted to minSize.
    expect(panelComponent.boundedMaxSize()).toBe(80);
    expect(panelComponent.currentSize()).toBe(80);

    panelComponent.onResizeEnd({ width: 200 });
    expect(hostComponent.resizedValue()).toEqual({ size: 80 });
  });

  it('uses viewport dimensions on the cross axis', () => {
    hostComponent.dock.set('viewport');
    hostComponent.position.set('left');
    hostFixture.detectChanges();

    expect(panelComponent.crossAxisSize()).toBe(900);

    hostComponent.position.set('bottom');
    hostFixture.detectChanges();

    expect(panelComponent.crossAxisSize()).toBe(1280);
  });

  it('returns defaults for an unsupported runtime position', () => {
    hostComponent.position.set('center' as FabuiPanelPosition);
    hostFixture.detectChanges();

    expect(panelComponent.isHorizontal()).toBe(false);
    expect(panelComponent.isVertical()).toBe(false);
    expect(panelComponent.resizableHandle()).toBe('none');
    expect(panelComponent.crossAxisSize()).toBe(0);
  });

  it('ignores invalid resize events', () => {
    panelComponent.onResizeEnd(undefined);
    expect(hostComponent.resizedValue()).toBeNull();

    panelComponent.onResizeEnd({ width: Number.NaN });
    expect(hostComponent.resizedValue()).toBeNull();

    panelComponent.onResizeEnd({ width: -100 });
    expect(hostComponent.resizedValue()).toBeNull();
  });
});
