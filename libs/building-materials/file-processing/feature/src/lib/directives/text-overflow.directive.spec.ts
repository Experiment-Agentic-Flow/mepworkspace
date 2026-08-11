import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TextOverflowDirective } from './text-overflow.directive';

@Component({
  template: `<span mepTextOverflow #overflow="textOverflow">some text</span>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TextOverflowDirective],
})
class TestHostComponent {}

describe('TextOverflowDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let directive: TextOverflowDirective;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    directive = fixture.debugElement.query(By.directive(TextOverflowDirective)).injector.get(TextOverflowDirective);
  });

  it('should create the directive', () => {
    expect(directive).toBeTruthy();
  });

  describe('isOverflowing signal', () => {
    it('should default to false', () => {
      expect(directive.isOverflowing()).toBe(false);
    });
  });

  describe('ngAfterViewInit()', () => {
    it('should set isOverflowing to false when element does not overflow', (done) => {
      const el = fixture.debugElement.query(By.directive(TextOverflowDirective)).nativeElement as HTMLElement;
      Object.defineProperty(el, 'scrollWidth', { value: 50, configurable: true });
      Object.defineProperty(el, 'clientWidth', { value: 100, configurable: true });

      directive.ngAfterViewInit();

      setTimeout(() => {
        expect(directive.isOverflowing()).toBe(false);
        done();
      }, 10);
    });

    it('should set isOverflowing to true when scrollWidth exceeds clientWidth', (done) => {
      const el = fixture.debugElement.query(By.directive(TextOverflowDirective)).nativeElement as HTMLElement;
      Object.defineProperty(el, 'scrollWidth', { value: 200, configurable: true });
      Object.defineProperty(el, 'clientWidth', { value: 100, configurable: true });

      directive.ngAfterViewInit();

      setTimeout(() => {
        expect(directive.isOverflowing()).toBe(true);
        done();
      }, 10);
    });

    it('should set isOverflowing to false when scrollWidth equals clientWidth', (done) => {
      const el = fixture.debugElement.query(By.directive(TextOverflowDirective)).nativeElement as HTMLElement;
      Object.defineProperty(el, 'scrollWidth', { value: 100, configurable: true });
      Object.defineProperty(el, 'clientWidth', { value: 100, configurable: true });

      directive.ngAfterViewInit();

      setTimeout(() => {
        expect(directive.isOverflowing()).toBe(false);
        done();
      }, 10);
    });
  });
});
