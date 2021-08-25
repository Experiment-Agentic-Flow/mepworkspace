import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { BusyDirective } from '@hcworkspace/utils-common';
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

 it('should show the panel when the slider view has initialized when the panel is set to open', async() => {
      const testFixture = TestBed.createComponent(SliderPanelComponent);
      const component = testFixture.componentInstance;
      component.isOpen = true;
      component.ngAfterViewInit();
      testFixture.detectChanges();

      const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLDivElement;
      expect(panel.classList).toContain('open');
  });

  it('should NOT show the panel when the slider until the view has initialized when the panel is set to open', async() => {
    const testFixture = TestBed.createComponent(SliderPanelComponent);
    const component = testFixture.componentInstance;
    component.isOpen = true;
    testFixture.detectChanges();

    const panel = testFixture.debugElement.query(By.css('#sidePanel')).nativeElement as HTMLDivElement;
    expect(panel.classList).not.toContain('open');
});
});
