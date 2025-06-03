import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DETECTED_SCALE_NAME_NOT_FOUND, Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AiErrorIcon } from '@hcworkspace/shared/user-interface/icons';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockModule } from 'ng-mocks';
import { DrawingScaleSelectComponent } from './drawing-scale-select.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Subject } from 'rxjs';

describe('DrawingScaleSelectComponent', () => {
  let component: DrawingScaleSelectComponent;
  let fixture: ComponentFixture<DrawingScaleSelectComponent>;
  let drawingsFacadeMock: Partial<DrawingsFacade>;
  let scaleChangeFailedSubject: Subject<void>;

  beforeEach(async () => {
    scaleChangeFailedSubject = new Subject<void>();

    drawingsFacadeMock = {
      scaleChangeFailed$: scaleChangeFailedSubject.asObservable()
    };

    await TestBed.configureTestingModule({
      declarations: [DrawingScaleSelectComponent, MockComponent(AiErrorIcon)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(NgSelectModule),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacadeMock }
      ],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent(inputs: { activeDrawing?: Drawing } = {}) {
    fixture = TestBed.createComponent(DrawingScaleSelectComponent);
    component = fixture.componentInstance;
    if ('activeDrawing' in inputs) {
      fixture.componentRef.setInput('activeDrawing', inputs.activeDrawing);
    }
    fixture.detectChanges();
    return component;
  }

  describe('activeDrawingScaleId', () => {
    it('should set activeDrawingScaleId from input activeDrawing', () => {
      createComponent({
        activeDrawing: { scale: { id: 'test-scale' } } as Drawing,
      });
      expect(component.activeDrawingScaleId()).toEqual('test-scale');
    });

    it('should be undefined if activeDrawing input is not set', () => {
      createComponent();
      expect(component.activeDrawingScaleId()).toEqual(undefined);
    });
  });

  describe('isDetectedScaleInUse', () => {
    it('should return true if detected scale is in use', () => {
      createComponent({
        activeDrawing: { scale: { name: 'detected-scale' }, detectedScaleName: 'detected-scale' } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeTrue();
    });

    it('should return false if detected scale is not in use', () => {
      createComponent({
        activeDrawing: { scale: { name: 'not-detected-scale' }, detectedScaleName: 'detected-scale' } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeFalse();
    });
  });

  describe('isDetectedScaleNotFound', () => {
    it('should return true if scale detection ran but no scale was found', () => {
      createComponent({
        activeDrawing: { detectedScaleName: DETECTED_SCALE_NAME_NOT_FOUND } as Drawing,
      });
      expect(component.isDetectedScaleNotFound()).toBeTrue();
    });

    it('should return false if scale detection did not run', () => {
      createComponent({
        activeDrawing: { detectedScaleName: undefined } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeFalse();
    });
  });

  describe('open', () => {
    it('should open the ngSelect', () => {
      createComponent();
      jest.spyOn(component.ngSelect, 'open');

      component.open();

      expect(component.ngSelect.open).toHaveBeenCalled();
    });
  });

  describe('onChange', () => {
    it('should emit change event with new and previous scale', () => {
      createComponent({
        activeDrawing: { scale: { id: 'previous-scale' } } as Drawing,
      });
      jest.spyOn(component.change, 'emit');

      component.onChange({ id: 'new-scale' } as Scale);

      expect(component.change.emit).toHaveBeenCalledWith({
        newScale: { id: 'new-scale' } as Scale,
        previousScale: { id: 'previous-scale' } as Scale,
      });
    });
  });

  describe('onClose', () => {
    it('should blur the ngSelect', () => {
      createComponent();
      jest.spyOn(component.ngSelect, 'blur');

      component.onClose();

      expect(component.ngSelect.blur).toHaveBeenCalled();
    });
  });

  describe('onCalibrate', () => {
    it('should close the ngSelect and emit calibrate event', () => {
      createComponent();
      jest.spyOn(component.ngSelect, 'close');
      jest.spyOn(component.calibrate, 'emit');

      component.onCalibrate();

      expect(component.ngSelect.close).toHaveBeenCalled();
      expect(component.calibrate.emit).toHaveBeenCalled();
    });
  });

  describe('constructor', () => {
    it('should subscribe to drawingFacade.scaleChangeFailed$ and call ngSelect.writeValue on emission', () => {
      createComponent({
        activeDrawing: { scale: { id: 'current-scale' } } as Drawing,
      });

      jest.spyOn(component.ngSelect, 'writeValue');

      scaleChangeFailedSubject.next();

      expect(component.ngSelect.writeValue).toHaveBeenCalledWith('current-scale');
    });

    it('should handle undefined activeDrawingScaleId when scale change fails', () => {
      createComponent();

      jest.spyOn(component.ngSelect, 'writeValue');

      scaleChangeFailedSubject.next();

      expect(component.ngSelect.writeValue).toHaveBeenCalledWith(undefined);
    });
  });
});
