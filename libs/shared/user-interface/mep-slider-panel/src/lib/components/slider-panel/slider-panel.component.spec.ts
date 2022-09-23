import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MockDirective } from 'ng-mocks';
import { SliderPanelComponent } from './slider-panel.component';

@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

describe('SliderPanelComponent', () => {
  let component: SliderPanelComponent;
  let fixture: ComponentFixture<SliderPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [SliderPanelComponent, CdkTrapFocusStubDirective, MockDirective(SpinnerDirective)],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SliderPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when isOpen is set with true', () => {
    spyOn(component.open, 'emit');

    component.isOpen = true;

    expect(component.open.emit).toHaveBeenCalledWith(true);
  });

  it('should set _isOpen with isOpen() setter', () => {
    component.isOpen = true;

    expect(component.isOpen).toEqual(true);

    component.isOpen = false;

    expect(component.isOpen).toEqual(false);
  });

  it('should set _isHeaderHidden with isHeaderHidden() setter', () => {
    component.isHeaderHidden = true;

    expect(component.isHeaderHidden).toEqual(true);

    component.isHeaderHidden = false;

    expect(component.isHeaderHidden).toEqual(false);
  });

  it('should set _isFooterHidden with isFooterHidden() setter', () => {
    component.isFooterHidden = true;

    expect(component.isFooterHidden).toEqual(true);

    component.isFooterHidden = false;

    expect(component.isFooterHidden).toEqual(false);
  });

  it('slideDirectionCssClass should return vertical-panel-top if slideDirection is top', () => {
    component.slideDirection = 'top';

    expect(component.slideDirectionClassCss).toEqual('vertical-panel vertical-panel-top');
  });

  it('slideDirectionCssClass should return vertical-panel-bottom if slideDirection is bottom', () => {
    component.slideDirection = 'bottom';

    expect(component.slideDirectionClassCss).toEqual('vertical-panel vertical-panel-bottom');
  });

  it('closePanel should cause close EventEmitter to emit true', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });

  describe('busy spinner', () => {
    it('should show a spinner when configured as busy', fakeAsync(() => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.showMepBusy = true;
      testFixture.detectChanges();

      const spinner = testFixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeTruthy();
    }));

    it('should show a spinner of the configured size ', () => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.mepBusySize = 'large';
      testFixture.detectChanges();

      const spinner = testFixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinnerSize).toEqual('large');
    });

    it('should show a spinner at the the configured position', () => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.mepBusyPosition = 'top';
      testFixture.detectChanges();

      const spinner = testFixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinnerPosition).toEqual('top');
    });
  });

  ['top', 'bottom'].forEach((slideDirection) =>
    it('should ONLY show the panel after the slider has been initialized for the first time when configured as open', async () => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.isOpen = true;
      component.slideDirection = slideDirection;

      let panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;

      expect(panel.classList).not.toContain('open');

      testFixture.detectChanges();

      panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
      expect(panel.classList).toContain('open');
    })
  );

  ['top', 'bottom'].forEach((slideDirection) =>
    it('should close the panel when input changes from open to closed', () => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.isOpen = true;
      component.slideDirection = slideDirection;
      testFixture.detectChanges();

      component.ngOnChanges({ isOpen: { currentValue: false } });
      testFixture.detectChanges();

      const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
      const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
        .nativeElement as HTMLElement;
      expect(panel.classList).not.toContain('open');
      expect(additionalButton.classList).not.toContain('open');
    })
  );

  it('should close the panel when input changes from open to closed and slide direction is left', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    let component = testFixture.componentInstance;
    component.isOpen = true;
    component.slideDirection = 'left';
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: false } });
    testFixture.componentRef.setInput('isOpen', false);
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
      .nativeElement as HTMLElement;

    expect(panel.classList).not.toContain('open');
    expect(panel.style.left).toBe('-300px');
    expect(panel.style.right).toBe('unset');
    expect(additionalButton.style.left).toBe('0px');
    expect(additionalButton.style.right).toBe('unset');
  });

  it('should close the panel when input changes from open to closed and slide direction is right', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    let component = testFixture.componentInstance;
    component.isOpen = true;
    component.slideDirection = 'right';
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: false } });
    testFixture.componentRef.setInput('isOpen', false);
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
      .nativeElement as HTMLElement;

    expect(panel.classList).not.toContain('open');
    expect(panel.style.left).toBe('unset');
    expect(panel.style.right).toBe('-300px');
    expect(additionalButton.style.left).toBe('unset');
    expect(additionalButton.style.right).toBe('0px');
  });

  it('should open the panel when input changes from closed to open and slide direction is left', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    let component = testFixture.componentInstance;
    component.isOpen = false;
    component.slideDirection = 'left';
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: true } });
    testFixture.componentRef.setInput('isOpen', true);
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
      .nativeElement as HTMLElement;

    expect(panel.classList).toContain('open');
    expect(panel.style.left).toBe('0px');
    expect(panel.style.right).toBe('unset');
    expect(additionalButton.style.left).toBe('300px');
    expect(additionalButton.style.right).toBe('unset');
  });

  it('should open the panel when input changes from closed to open and slide direction is right', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    let component = testFixture.componentInstance;
    component.isOpen = false;
    component.slideDirection = 'right';
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: true } });
    testFixture.componentRef.setInput('isOpen', true);
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
      .nativeElement as HTMLElement;

    expect(panel.classList).toContain('open');
    expect(panel.style.left).toBe('unset');
    expect(panel.style.right).toBe('0px');
    expect(additionalButton.style.left).toBe('unset');
    expect(additionalButton.style.right).toBe('300px');
  });

  it('should ignore changes to open the panel when the panel has not yet been initialized', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.ngOnChanges({ isOpen: { currentValue: true, firstChange: true } });

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    const additionalButton = testFixture.debugElement.query(By.css('#additional-button-area'))
      .nativeElement as HTMLElement;

    expect(panel.classList).not.toContain('open');
    expect(panel.style.left).toBe('');
    expect(panel.style.right).toBe('');
    expect(additionalButton.style.left).toBe('');
    expect(additionalButton.style.right).toBe('');
  });
});
