import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DxSliderTestDoubleComponent,
  DxoTooltipTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Subscription } from 'rxjs';
import { MaximumZoomLevelComponent } from './maximum-zoom-level.component';

describe('MaximumZoomLevelComponent', () => {
  let component: MaximumZoomLevelComponent;
  let fixture: ComponentFixture<MaximumZoomLevelComponent>;
  let zoomSubscription: Subscription;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
      ],
      declarations: [DxSliderTestDoubleComponent, DxoTooltipTestDoubleComponent, MaximumZoomLevelComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MaximumZoomLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.maximumZoomLevelChanged, 'emit');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should emit the latest value for canvas maximum zoom level', fakeAsync(() => {
      component.onZoomChanged(1234);
      tick(200);

      component.onZoomChanged(5678);
      tick(301);

      flush();

      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledTimes(1);
      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledWith(5678);
    }));
  });

  describe('onZoomChanged()', () => {
    it('should emit the changed value for zoom level', fakeAsync(() => {
      component.onZoomChanged(2345);
      tick(301);

      flush();

      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledTimes(1);
      expect(component.maximumZoomLevelChanged.emit).toHaveBeenCalledWith(2345);
    }));
  });
});
