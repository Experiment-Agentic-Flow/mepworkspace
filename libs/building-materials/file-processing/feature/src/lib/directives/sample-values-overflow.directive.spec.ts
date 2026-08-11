import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SampleValuesOverflowDirective } from './sample-values-overflow.directive';

@Component({
  template: `
    <div
      mepSampleValuesOverflow
      #overflow="sampleValuesOverflow"
      [collapsedSampleValues]="collapsedSampleValues"
      [visibleValuesCount]="visibleValuesCount"
    >
      <div [attr.data-row-id]="'row1'">
        <span class="sample-chip">Value1</span>
        <span>, </span>
        <span class="sample-chip">Value2</span>
        <span>, </span>
        <span class="sample-chip">Value3</span>
      </div>
    </div>
  `,
  imports: [SampleValuesOverflowDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class TestHostComponent {
  readonly collapsedSampleValues = signal<Record<string, boolean>>({});
  readonly visibleValuesCount = signal<Record<string, number>>({});
}

describe('SampleValuesOverflowDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let directive: SampleValuesOverflowDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    directive = fixture.debugElement
      .query(By.directive(SampleValuesOverflowDirective))
      .injector.get(SampleValuesOverflowDirective);
  });

  it('should create the directive', () => {
    expect(directive).toBeTruthy();
  });

  it('should have collapsedSampleValues signal', () => {
    expect(directive.collapsedSampleValues).toBeDefined();
    expect(directive.collapsedSampleValues()).toEqual({});
  });

  it('should have visibleValuesCount signal', () => {
    expect(directive.visibleValuesCount).toBeDefined();
    expect(directive.visibleValuesCount()).toEqual({});
  });

  describe('ngAfterViewInit', () => {
    it('should call initializeDisplayState after 100ms timeout', (done) => {
      const spy = jest.spyOn(directive as any, 'initializeDisplayState');

      directive.ngAfterViewInit();

      setTimeout(() => {
        expect(spy).toHaveBeenCalled();
        done();
      }, 150);
    });
  });

  describe('initializeDisplayState', () => {
    it('should return early when no container with data-row-id is found', () => {
      const nativeElement = (directive as any).host.nativeElement;
      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(null);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()).toEqual({});
      expect(directive.visibleValuesCount()).toEqual({});
    });

    it('should return early when container has no data-row-id attribute', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()).toEqual({});
      expect(directive.visibleValuesCount()).toEqual({});
    });

    it('should return early when content does not overflow', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');

      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 100 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 100 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()).toEqual({});
      expect(directive.visibleValuesCount()).toEqual({});
    });

    it('should return early when only one chip exists', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');

      const chip = document.createElement('span');
      chip.className = 'sample-chip';
      container.appendChild(chip);

      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 200 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 100 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()).toEqual({});
      expect(directive.visibleValuesCount()).toEqual({});
    });

    it('should collapse when content overflows with multiple chips', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');

      const chip1 = document.createElement('span');
      chip1.className = 'sample-chip';
      const chip2 = document.createElement('span');
      chip2.className = 'sample-chip';
      const chip3 = document.createElement('span');
      chip3.className = 'sample-chip';

      container.appendChild(chip1);
      container.appendChild(chip2);
      container.appendChild(chip3);

      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 300 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 200 });

      jest.spyOn(container, 'querySelector').mockReturnValue(null);
      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()['row1']).toBe(true);
      expect(directive.visibleValuesCount()['row1']).toBeGreaterThan(0);
      expect(directive.visibleValuesCount()['row1']).toBeLessThan(3);
    });

    it('should calculate visible count based on overflow amount', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');

      for (let i = 0; i < 5; i++) {
        const chip = document.createElement('span');
        chip.className = 'sample-chip';
        container.appendChild(chip);
      }

      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 500 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 300 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()['row1']).toBe(true);
      expect(directive.visibleValuesCount()['row1']).toBe(2);
    });

    it('should ensure at least 1 item is visible', () => {
      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');

      const chip1 = document.createElement('span');
      chip1.className = 'sample-chip';
      const chip2 = document.createElement('span');
      chip2.className = 'sample-chip';

      container.appendChild(chip1);
      container.appendChild(chip2);

      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 1000 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 50 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()['row1']).toBe(true);
      expect(directive.visibleValuesCount()['row1']).toBe(1);
    });

    it('should skip re-measurement when rowId already exists in collapsedSampleValues', () => {
      directive.collapsedSampleValues.update((prev) => ({ ...prev, row1: true }));
      directive.visibleValuesCount.update((prev) => ({ ...prev, row1: 2 }));

      const nativeElement = (directive as any).host.nativeElement;
      const container = document.createElement('div');
      container.setAttribute('data-row-id', 'row1');
      const chip1 = document.createElement('span');
      chip1.className = 'sample-chip';
      const chip2 = document.createElement('span');
      chip2.className = 'sample-chip';
      container.appendChild(chip1);
      container.appendChild(chip2);
      Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 300 });
      Object.defineProperty(container, 'clientWidth', { configurable: true, value: 100 });
      jest.spyOn(nativeElement, 'querySelector').mockReturnValue(container);

      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()).toEqual({ row1: true });
      expect(directive.visibleValuesCount()).toEqual({ row1: 2 });
    });

    it('should handle multiple rows independently', () => {
      const nativeElement = (directive as any).host.nativeElement;

      const container1 = document.createElement('div');
      container1.setAttribute('data-row-id', 'row1');
      const chip1 = document.createElement('span');
      chip1.className = 'sample-chip';
      const chip2 = document.createElement('span');
      chip2.className = 'sample-chip';
      container1.appendChild(chip1);
      container1.appendChild(chip2);
      Object.defineProperty(container1, 'scrollWidth', { configurable: true, value: 300 });
      Object.defineProperty(container1, 'clientWidth', { configurable: true, value: 200 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValueOnce(container1);
      (directive as any).initializeDisplayState();

      const container2 = document.createElement('div');
      container2.setAttribute('data-row-id', 'row2');
      const chip3 = document.createElement('span');
      chip3.className = 'sample-chip';
      const chip4 = document.createElement('span');
      chip4.className = 'sample-chip';
      const chip5 = document.createElement('span');
      chip5.className = 'sample-chip';
      container2.appendChild(chip3);
      container2.appendChild(chip4);
      container2.appendChild(chip5);
      Object.defineProperty(container2, 'scrollWidth', { configurable: true, value: 450 });
      Object.defineProperty(container2, 'clientWidth', { configurable: true, value: 300 });

      jest.spyOn(nativeElement, 'querySelector').mockReturnValueOnce(container2);
      (directive as any).initializeDisplayState();

      expect(directive.collapsedSampleValues()['row1']).toBe(true);
      expect(directive.collapsedSampleValues()['row2']).toBe(true);
      expect(directive.visibleValuesCount()['row1']).toBeDefined();
      expect(directive.visibleValuesCount()['row2']).toBeDefined();
    });
  });
});
