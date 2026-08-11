import { Component, DebugElement, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CheckTruncationDirective } from './check-truncation.directive';

@Component({
  template: `
    <div style="width: 100px" mepCheckTruncation (isTruncated)="onTruncated($event)">
      This is a long text that should be truncated
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  isTruncated: boolean | undefined;
  onTruncated(truncated: boolean) {
    this.isTruncated = truncated;
  }
}

describe('CheckTruncationDirective', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let debugEl: DebugElement;
  let directive: CheckTruncationDirective;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TestComponent, CheckTruncationDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    debugEl = fixture.debugElement.query(By.directive(CheckTruncationDirective));
    directive = debugEl.injector.get(CheckTruncationDirective);

    Object.defineProperties(debugEl.nativeElement, {
      scrollWidth: { value: 150, configurable: true },
      offsetWidth: { value: 100, configurable: true },
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(directive).toBeTruthy();
  });

  it('should emit true when scrollWith - offsetWidth > buffer', fakeAsync(() => {
    directive.checkTruncation();
    tick(60);
    fixture.detectChanges();
    expect(component.isTruncated).toBe(true);
  }));

  it('should emit true when scrollWidth - offsetWidth = buffer', fakeAsync(() => {
    Object.defineProperties(debugEl.nativeElement, {
      offsetWidth: { value: 149, configurable: true },
    });
    directive.checkTruncation();
    tick(60);
    fixture.detectChanges();
    expect(component.isTruncated).toBe(true);
  }));

  it('should emit false when scrollWidth - offsetWidth < buffer', fakeAsync(() => {
    Object.defineProperties(debugEl.nativeElement, {
      offsetWidth: { value: 150, configurable: true },
    });
    directive.checkTruncation();
    tick(60);
    fixture.detectChanges();
    expect(component.isTruncated).toBe(false);
  }));

  it('should retry checkTruncation when scrollWidth and offsetWidth are 0', fakeAsync(() => {
    Object.defineProperties(debugEl.nativeElement, {
      scrollWidth: { value: 0, configurable: true },
      offsetWidth: { value: 0, configurable: true },
    });
    const spy = jest.spyOn(directive, 'checkTruncation');
    directive.checkTruncation();
    tick(150);
    expect(spy).toHaveBeenCalledTimes(2);
  }));
});
