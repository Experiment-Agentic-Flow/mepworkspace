import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CheckTruncatedTitleDirective } from './check-truncated-title.directive';

@Component({
  template: `
    <div
      [style.max-width.px]="maxWidth"
      style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
      mepCheckTruncatedTitle
      (isTruncated)="onTruncated($event)"
    >
      {{ text }}
    </div>
  `,
  standalone: false,
})
class TestCheckTruncationTitleComponent {
  text = 'trimbletechcont1@mailinator.com';
  maxWidth = 185;
  truncated: boolean | null = null;
  onTruncated(val: boolean) {
    this.truncated = val;
  }
}

describe('CheckTruncatedTitleDirective', () => {
  let fixture: ComponentFixture<TestCheckTruncationTitleComponent>;
  let host: TestCheckTruncationTitleComponent;
  let divEl: DebugElement;
  let directive: CheckTruncatedTitleDirective;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TestCheckTruncationTitleComponent, CheckTruncatedTitleDirective],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestCheckTruncationTitleComponent);
    host = fixture.componentInstance;
    divEl = fixture.debugElement.query(By.directive(CheckTruncatedTitleDirective));
    directive = fixture.debugElement.query(By.directive(CheckTruncatedTitleDirective)).injector.get(CheckTruncatedTitleDirective);
  });

  it('should create the directive instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should emit false when text is not truncated', () => {
    Object.defineProperty(divEl.nativeElement, 'scrollWidth', { value: 100 });
    Object.defineProperty(divEl.nativeElement, 'offsetWidth', { value: 200 });
    directive['checkTruncation']();
    expect(host.truncated).toBe(false);
  });

  it('should emit true when text is truncated', () => {
    Object.defineProperty(divEl.nativeElement, 'scrollWidth', { value: 300 });
    Object.defineProperty(divEl.nativeElement, 'offsetWidth', { value: 100 });
    directive['checkTruncation']();
    expect(host.truncated).toBe(true);
  });

  it('should respond to window resize', () => {
    const spy = jest.spyOn(directive as any, 'checkTruncation');
    window.dispatchEvent(new Event('resize'));
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('should disconnect MutationObserver on destroy', () => {
    const disconnectSpy = jest.fn();
    directive['observer'] = { disconnect: disconnectSpy } as any;
    directive.ngOnDestroy();
    expect(disconnectSpy).toHaveBeenCalled();
  });
});
