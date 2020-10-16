import {Directive, Input} from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SliderPanelComponent } from './slider-panel.component';

@Directive({ selector: '[cdkTrapFocus]' })
class CdkTrapFocusStubDirective {
  @Input() cdkTrapFocus;
}

describe('SliderPanelComponent', () => {
  let component: SliderPanelComponent;
  let fixture: ComponentFixture<SliderPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SliderPanelComponent, CdkTrapFocusStubDirective ],
    })
    .compileComponents();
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

  it('slideDirectionCssClass should return side-panel-left if slideFromLeft is true', () => {
    component.slideDirection = 'left';

    expect(component.slideDirectionClassCss).toEqual('side-panel side-panel-left');
  });

  it('closePanel should cause close EventEmitter to emit true', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });
});
