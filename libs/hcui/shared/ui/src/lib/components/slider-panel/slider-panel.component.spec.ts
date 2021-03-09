import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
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
      declarations: [SliderPanelComponent, CdkTrapFocusStubDirective, MockDirective(BusyDirective)],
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
});
