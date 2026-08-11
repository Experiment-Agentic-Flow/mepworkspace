import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RowHoverInitDirective } from './row-hover-init.directive';

@Component({
  standalone: true,
  imports: [RowHoverInitDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="ancestor-row">
      <button mepRowHoverInit ancestorSelector=".ancestor-row" (rowHoverChange)="hovered = $event"></button>
    </div>
  `,
})
class TestHostComponent {
  hovered: boolean | undefined;
}

@Component({
  standalone: true,
  imports: [RowHoverInitDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="ancestor-row">
      <button mepRowHoverInit ancestorSelector=".no-such-ancestor" (rowHoverChange)="hovered = $event"></button>
    </div>
  `,
})
class NoAncestorHostComponent {
  hovered: boolean | undefined;
}

describe('RowHoverInitDirective', () => {
  describe('when ancestor exists', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let host: TestHostComponent;
    let ancestorEl: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
        providers: [provideZoneChangeDetection()],
      }).compileComponents();

      fixture = TestBed.createComponent(TestHostComponent);
      host = fixture.componentInstance;
      fixture.detectChanges();

      ancestorEl = fixture.debugElement.query(By.css('.ancestor-row')).nativeElement;
    });

    it('should create the directive', () => {
      const dir = fixture.debugElement.query(By.directive(RowHoverInitDirective));
      expect(dir).toBeTruthy();
    });

    it('should emit true when ancestor receives mouseenter', () => {
      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      expect(host.hovered).toBeTruthy();
    });

    it('should emit false when ancestor receives mouseleave', () => {
      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      ancestorEl.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
      expect(host.hovered).toBeFalsy();
    });

    it('should emit on multiple hover cycles', () => {
      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      expect(host.hovered).toBeTruthy();

      ancestorEl.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
      expect(host.hovered).toBeFalsy();

      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      expect(host.hovered).toBeTruthy();
    });

    it('should remove listeners when directive is destroyed', () => {
      fixture.destroy();
      host.hovered = undefined;

      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      expect(host.hovered).toBeUndefined();
    });
  });

  describe('when ancestor does not exist', () => {
    let fixture: ComponentFixture<NoAncestorHostComponent>;
    let host: NoAncestorHostComponent;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [NoAncestorHostComponent],
        providers: [provideZoneChangeDetection()],
      }).compileComponents();

      fixture = TestBed.createComponent(NoAncestorHostComponent);
      host = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should not emit when no matching ancestor is found', () => {
      const ancestorEl: HTMLElement = fixture.debugElement.query(By.css('.ancestor-row')).nativeElement;
      ancestorEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
      expect(host.hovered).toBeUndefined();
    });
  });
});
