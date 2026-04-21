import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { OverlayCanvasControlsComponent } from './overlay-canvas-controls.component';

describe('OverlayCanvasControlsComponent', () => {
  let component: OverlayCanvasControlsComponent;
  let fixture: ComponentFixture<OverlayCanvasControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        OverlayCanvasControlsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OverlayCanvasControlsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when component is initialized', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should update local values when inputs change after first change', () => {
      component.overlayWidth = 120;
      component.overlayHeight = 80;
      component.overlayRotation = 721.4;

      component.ngOnChanges({
        overlayWidth: new SimpleChange(0, 120, false),
        overlayHeight: new SimpleChange(0, 80, false),
        overlayRotation: new SimpleChange(0, 721.4, false),
      });

      expect(component.localWidth).toBe(120);
      expect(component.localHeight).toBe(80);
      expect(component.localRotation).toBe(1);
      expect(component.localRotationInput).toBe('1');
    });

    it('should not update local values when changes are first change', () => {
      component.localWidth = 10;
      component.localHeight = 20;
      component.localRotation = 30;
      component.localRotationInput = '30';

      component.overlayWidth = 120;
      component.overlayHeight = 80;
      component.overlayRotation = 40;

      component.ngOnChanges({
        overlayWidth: new SimpleChange(undefined, 120, true),
        overlayHeight: new SimpleChange(undefined, 80, true),
        overlayRotation: new SimpleChange(undefined, 40, true),
      });

      expect(component.localWidth).toBe(10);
      expect(component.localHeight).toBe(20);
      expect(component.localRotation).toBe(30);
      expect(component.localRotationInput).toBe('30');
    });
  });

  describe('toggleOverlayColors', () => {
    it('should toggle the overlay colors panel when called repeatedly', () => {
      expect(component.isOverlayColorsExpanded).toBe(false);

      component.toggleOverlayColors();
      expect(component.isOverlayColorsExpanded).toBe(true);

      component.toggleOverlayColors();
      expect(component.isOverlayColorsExpanded).toBe(false);
    });
  });

  describe('onInputFocus', () => {
    it('should select the input text when target is an input element', () => {
      const input = document.createElement('input');
      const selectSpy = jest.spyOn(input, 'select');
      const focusEvent = new FocusEvent('focus');
      Object.defineProperty(focusEvent, 'target', { value: input });

      component.onInputFocus(focusEvent);

      expect(selectSpy).toHaveBeenCalled();
    });

    it('should not throw when the event target is null', () => {
      const focusEvent = new FocusEvent('focus');
      expect(() => component.onInputFocus(focusEvent)).not.toThrow();
    });
  });

  describe('focusAndSelect', () => {
    it('should focus and select the provided input', () => {
      const input = document.createElement('input');
      const focusSpy = jest.spyOn(input, 'focus');
      const selectSpy = jest.spyOn(input, 'select');

      component.focusAndSelect(input);

      expect(focusSpy).toHaveBeenCalled();
      expect(selectSpy).toHaveBeenCalled();
    });
  });

  describe('stepRotation', () => {
    it('should update, normalize and emit rotation when stepping', () => {
      const input = document.createElement('input');
      const focusSpy = jest.spyOn(input, 'focus');
      const selectSpy = jest.spyOn(input, 'select');
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');
      component.localRotation = 359;

      component.stepRotation(2, input);

      expect(component.localRotation).toBe(1);
      expect(component.localRotationInput).toBe('1');
      expect(rotationEmitSpy).toHaveBeenCalledWith(1);
      expect(focusSpy).toHaveBeenCalled();
      expect(selectSpy).toHaveBeenCalled();
    });

    it('should wrap negative result to positive when stepping below zero', () => {
      const input = document.createElement('input');
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');
      component.localRotation = 0;

      component.stepRotation(-1, input);

      expect(component.localRotation).toBe(359);
      expect(component.localRotationInput).toBe('359');
      expect(rotationEmitSpy).toHaveBeenCalledWith(359);
    });
  });

  describe('onRotationInput', () => {
    it('should store the typed rotation string when value changes', () => {
      component.onRotationInput(' 45 ');

      expect(component.localRotationInput).toBe(' 45 ');
    });
  });

  describe('onRotationArrowKey', () => {
    it('should use parsed input value when valid and emit normalized result', () => {
      const input = document.createElement('input');
      const focusSpy = jest.spyOn(input, 'focus');
      const selectSpy = jest.spyOn(input, 'select');
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');
      const event = { preventDefault: jest.fn() } as unknown as KeyboardEvent;
      component.localRotationInput = '359';
      component.localRotation = 10;

      component.onRotationArrowKey(2, input, event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.localRotation).toBe(1);
      expect(component.localRotationInput).toBe('1');
      expect(rotationEmitSpy).toHaveBeenCalledWith(1);
      expect(focusSpy).toHaveBeenCalled();
      expect(selectSpy).toHaveBeenCalled();
    });

    it('should fallback to local rotation when parsed input is not finite', () => {
      const input = document.createElement('input');
      const event = { preventDefault: jest.fn() } as unknown as KeyboardEvent;
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');
      component.localRotationInput = 'abc';
      component.localRotation = 10;

      component.onRotationArrowKey(5, input, event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.localRotation).toBe(15);
      expect(component.localRotationInput).toBe('15');
      expect(rotationEmitSpy).toHaveBeenCalledWith(15);
    });
  });

  describe('commitRotationInput', () => {
    it('should reset input when trimmed value is empty', () => {
      const onRotationChangeSpy = jest.spyOn(component, 'onRotationChange');
      component.localRotation = 12;
      component.localRotationInput = '   ';

      component.commitRotationInput();

      expect(component.localRotationInput).toBe('12');
      expect(onRotationChangeSpy).not.toHaveBeenCalled();
    });

    it('should reset input when trimmed value is just a minus sign', () => {
      const onRotationChangeSpy = jest.spyOn(component, 'onRotationChange');
      component.localRotation = 18;
      component.localRotationInput = ' - ';

      component.commitRotationInput();

      expect(component.localRotationInput).toBe('18');
      expect(onRotationChangeSpy).not.toHaveBeenCalled();
    });

    it('should reset input when parsed number is not finite', () => {
      const onRotationChangeSpy = jest.spyOn(component, 'onRotationChange');
      component.localRotation = 50;
      component.localRotationInput = 'NaN';

      component.commitRotationInput();

      expect(component.localRotationInput).toBe('50');
      expect(onRotationChangeSpy).not.toHaveBeenCalled();
    });

    it('should commit and normalize rotation when parsed number is valid', () => {
      component.localRotation = 0;
      component.localRotationInput = ' 365.6 ';
      const onRotationChangeSpy = jest.spyOn(component, 'onRotationChange');

      component.commitRotationInput();

      expect(onRotationChangeSpy).toHaveBeenCalledWith(365.6);
      expect(component.localRotation).toBe(6);
      expect(component.localRotationInput).toBe('6');
    });
  });

  describe('onWidthChange', () => {
    it('should update and emit width when new width is positive', () => {
      const widthEmitSpy = jest.spyOn(component.widthChange, 'emit');

      component.onWidthChange(25);

      expect(component.localWidth).toBe(25);
      expect(widthEmitSpy).toHaveBeenCalledWith(25);
    });

    it('should ignore width changes when new width is not positive', () => {
      const widthEmitSpy = jest.spyOn(component.widthChange, 'emit');
      component.localWidth = 20;

      component.onWidthChange(0);
      component.onWidthChange(-1);

      expect(component.localWidth).toBe(20);
      expect(widthEmitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onHeightChange', () => {
    it('should update and emit height when new height is positive', () => {
      const heightEmitSpy = jest.spyOn(component.heightChange, 'emit');

      component.onHeightChange(30);

      expect(component.localHeight).toBe(30);
      expect(heightEmitSpy).toHaveBeenCalledWith(30);
    });

    it('should ignore height changes when new height is not positive', () => {
      const heightEmitSpy = jest.spyOn(component.heightChange, 'emit');
      component.localHeight = 22;

      component.onHeightChange(0);
      component.onHeightChange(-2);

      expect(component.localHeight).toBe(22);
      expect(heightEmitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onRotationChange', () => {
    it('should normalize and emit rotation when value is finite', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(719.6);

      expect(component.localRotation).toBe(0);
      expect(rotationEmitSpy).toHaveBeenCalledWith(0);
    });

    it('should return zero when rotation is not finite', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(Number.NaN);

      expect(component.localRotation).toBe(0);
      expect(rotationEmitSpy).toHaveBeenCalledWith(0);
    });

    it('should normalize negative zero to zero when rotation rounds to negative zero', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(-0.2);

      expect(component.localRotation).toBe(0);
      expect(Object.is(component.localRotation, -0)).toBe(false);
      expect(rotationEmitSpy).toHaveBeenCalledWith(0);
    });

    it('should wrap negative rotation to its positive equivalent', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(-10);

      expect(component.localRotation).toBe(350);
      expect(rotationEmitSpy).toHaveBeenCalledWith(350);
    });

    it('should wrap -360 to 0', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(-360);

      expect(component.localRotation).toBe(0);
      expect(rotationEmitSpy).toHaveBeenCalledWith(0);
    });

    it('should wrap large negative rotation to positive equivalent', () => {
      const rotationEmitSpy = jest.spyOn(component.rotationChange, 'emit');

      component.onRotationChange(-370);

      expect(component.localRotation).toBe(350);
      expect(rotationEmitSpy).toHaveBeenCalledWith(350);
    });
  });

  describe('startContinuousStep', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      component.stopContinuousStep();
      jest.useRealTimers();
    });

    it('should fire one step immediately when called', () => {
      const input = document.createElement('input');
      const stepSpy = jest.spyOn(component, 'stepRotation');
      component.localRotation = 10;

      component.startContinuousStep(1, input);

      expect(stepSpy).toHaveBeenCalledTimes(1);
      expect(stepSpy).toHaveBeenCalledWith(1, input);
    });

    it('should not begin repeating before the 400ms delay elapses', () => {
      const input = document.createElement('input');
      const stepSpy = jest.spyOn(component, 'stepRotation');
      component.localRotation = 10;

      component.startContinuousStep(1, input);
      jest.advanceTimersByTime(399);

      expect(stepSpy).toHaveBeenCalledTimes(1);
    });

    it('should begin repeating at 60ms intervals after the 400ms delay', () => {
      const input = document.createElement('input');
      const stepSpy = jest.spyOn(component, 'stepRotation');
      component.localRotation = 10;

      component.startContinuousStep(1, input);
      jest.advanceTimersByTime(400);
      jest.advanceTimersByTime(60);

      expect(stepSpy).toHaveBeenCalledTimes(2);

      jest.advanceTimersByTime(60);

      expect(stepSpy).toHaveBeenCalledTimes(3);
    });
  });

  describe('stopContinuousStep', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should not throw when called with no timers running', () => {
      expect(() => component.stopContinuousStep()).not.toThrow();
    });

    it('should cancel the delay timer before it fires', () => {
      const input = document.createElement('input');
      const stepSpy = jest.spyOn(component, 'stepRotation');
      component.localRotation = 10;

      component.startContinuousStep(1, input);
      component.stopContinuousStep();
      jest.runAllTimers();

      expect(stepSpy).toHaveBeenCalledTimes(1);
    });

    it('should stop the repeat interval when already running', () => {
      const input = document.createElement('input');
      const stepSpy = jest.spyOn(component, 'stepRotation');
      component.localRotation = 10;

      component.startContinuousStep(1, input);
      jest.advanceTimersByTime(400 + 60 * 3);
      const callCountBeforeStop = stepSpy.mock.calls.length;

      component.stopContinuousStep();
      jest.advanceTimersByTime(60 * 5);

      expect(stepSpy).toHaveBeenCalledTimes(callCountBeforeStop);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call stopContinuousStep when the component is destroyed', () => {
      const stopSpy = jest.spyOn(component, 'stopContinuousStep');

      component.ngOnDestroy();

      expect(stopSpy).toHaveBeenCalled();
    });
  });

  describe('onInitialDrawingColorChange', () => {
    it('should update initialDrawingColor and emit the new color', () => {
      const emitSpy = jest.spyOn(component.initialDrawingColorChange, 'emit');

      component.onInitialDrawingColorChange('#FF0000');

      expect(component.initialDrawingColor).toBe('#FF0000');
      expect(emitSpy).toHaveBeenCalledWith('#FF0000');
    });
  });

  describe('onRevisedDrawingColorChange', () => {
    it('should update revisedDrawingColor and emit the new color', () => {
      const emitSpy = jest.spyOn(component.revisedDrawingColorChange, 'emit');

      component.onRevisedDrawingColorChange('#00FF00');

      expect(component.revisedDrawingColor).toBe('#00FF00');
      expect(emitSpy).toHaveBeenCalledWith('#00FF00');
    });
  });
});
