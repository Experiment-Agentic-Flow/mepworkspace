import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxTooltipModule } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { SliderPanelComponent } from './slider-panel.component';

@Directive({
  selector: '[cdkTrapFocus]',
  standalone: false,
})
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

describe('SliderPanelComponent', () => {
  let component: SliderPanelComponent;
  let fixture: ComponentFixture<SliderPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxTooltipModule],
      declarations: [SliderPanelComponent, CdkTrapFocusStubDirective, MockDirective(SpinnerDirective)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SliderPanelComponent);
    component = fixture.componentInstance;
    jest.spyOn(window, 'getComputedStyle').mockImplementation((element: Element) => {
      const styleDeclaration: CSSStyleDeclaration = {
        left: component.slideDirection === 'left' ? (component.isOpen ? component.panelWidth + 'px' : 0) : 'unset',
        right: component.slideDirection === 'right' ? (component.isOpen ? component.panelWidth + 'px' : 0) : 'unset',
      } as CSSStyleDeclaration;

      return styleDeclaration;
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when isOpen is set with true', () => {
    jest.spyOn(component.open, 'emit').mockImplementation();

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

  it('slideDirectionCssClass should return side-panel-left if slideDirection is left', () => {
    component.slideDirection = 'left';

    expect(component.slideDirectionClassCss).toEqual('side-panel side-panel-left');
  });

  it('slideDirectionCssClass should return side-panel-right if slideDirection is right', () => {
    component.slideDirection = 'right';

    expect(component.slideDirectionClassCss).toEqual('side-panel side-panel-right');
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
    jest.spyOn(component.close, 'emit').mockImplementation();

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

  it('should ONLY show the panel after the slider has been initialized for the first time when configured as open', async () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.isOpen = true;

    let panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    expect(panel.classList).not.toContain('open');

    testFixture.detectChanges();

    panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    expect(panel.classList).toContain('open');
  });

  it('should close the panel when input changes from open to closed', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.isOpen = true;
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: false } });
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    expect(panel.classList).not.toContain('open');
  });

  it('should open the panel when input changes from closed to open', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.isOpen = false;
    testFixture.detectChanges();

    component.ngOnChanges({ isOpen: { currentValue: true } });
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    expect(panel.classList).toContain('open');
  });

  it('should ignore changes to open the panel when the panel has not yet been initialized', () => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.ngOnChanges({ isOpen: { currentValue: true, firstChange: true } });

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLElement;
    expect(panel.classList).not.toContain('open');
  });

  describe('additional button area', () => {
    it('should slide out when input changes from open to closed and slide direction is left', () => {
      component.isOpen = true;
      component.slideDirection = 'left';
      fixture.detectChanges();

      component.ngOnChanges({ isOpen: { currentValue: false } });
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const additionalButton = fixture.debugElement.query(By.css('#additional-button-area'))
        .nativeElement as HTMLElement;

      const style = window.getComputedStyle(additionalButton);

      expect(style.left).toBe(0);
      expect(style.right).toBe('unset');
    });

    it('should slide out when input changes from open to closed and slide direction is right', () => {
      component.isOpen = true;
      component.slideDirection = 'right';
      fixture.detectChanges();

      component.ngOnChanges({ isOpen: { currentValue: false } });
      fixture.componentRef.setInput('isOpen', false);
      fixture.detectChanges();

      const additionalButton = fixture.debugElement.query(By.css('#additional-button-area'))
        .nativeElement as HTMLElement;

      const style = window.getComputedStyle(additionalButton);

      expect(style.left).toBe('unset');
      expect(style.right).toBe(0);
    });

    it('should slide in when input changes from closed to open and slide direction is left', () => {
      component.isOpen = false;
      component.slideDirection = 'left';
      fixture.detectChanges();

      component.ngOnChanges({ isOpen: { currentValue: true } });
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      const additionalButton = fixture.debugElement.query(By.css('#additional-button-area'))
        .nativeElement as HTMLElement;

      const style = window.getComputedStyle(additionalButton);

      expect(style.left).toBe('300px');
      expect(style.right).toBe('unset');
    });

    it('should slide in when input changes from closed to open and slide direction is right', () => {
      component.isOpen = false;
      component.slideDirection = 'right';
      fixture.detectChanges();

      component.ngOnChanges({ isOpen: { currentValue: true } });
      fixture.componentRef.setInput('isOpen', true);
      fixture.detectChanges();

      const additionalButton = fixture.debugElement.query(By.css('#additional-button-area'))
        .nativeElement as HTMLElement;

      const style = window.getComputedStyle(additionalButton);

      expect(style.left).toBe('unset');
      expect(style.right).toBe('300px');
    });
  });
});
