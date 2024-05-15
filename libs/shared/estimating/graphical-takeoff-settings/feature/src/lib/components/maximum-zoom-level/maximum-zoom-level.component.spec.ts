import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import {
  DxSliderTestDoubleComponent,
  DxoTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MaximumZoomLevelComponent } from './maximum-zoom-level.component';

describe('MaximumZoomLevelComponent', () => {
  let component: MaximumZoomLevelComponent;
  let fixture: ComponentFixture<MaximumZoomLevelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [DxSliderTestDoubleComponent, DxoTooltipTestDoubleComponent, MaximumZoomLevelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MaximumZoomLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.maximumZoomLevelChanged, 'emit');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('formatZoom()', () => {
    it('result should contain %', () => {
      expect(component.formatZoom(12.34)).toEqual('12.34%');
    });
  });

  describe('ngOnInit()', () => {
    it('should emit the latest value for canvas maximum zoom level', fakeAsync(() => {
      component.onZoomChanged({ value: 1234 });
      tick(400);

      component.onZoomChanged({ value: 5678 });
      tick(501);

      flush();

      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledTimes(1);
      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledWith(56.78);
    }));
  });

  describe('ngOnChanges()', () => {
    it('should use default value for "zoom level" when the input value is not defined', () => {
      const changes: SimpleChanges = {
        value: new SimpleChange(null, undefined, true),
      };

      component.ngOnChanges(changes);

      expect(component.value).toEqual(component.defaultValue);
    });

    it('should set canvas zoom level from changes', () => {
      const changes: SimpleChanges = {
        value: new SimpleChange(null, 12.34, true),
      };

      component.ngOnChanges(changes);

      expect(component.value).toEqual(1234);
    });
  });

  describe('onZoomChanged()', () => {
    it('should emit the changed value for zoom level', fakeAsync(() => {
      component.onZoomChanged({ value: 2345 });
      tick(501);

      flush();

      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledTimes(1);
      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledWith(23.45);
    }));
  });
});
