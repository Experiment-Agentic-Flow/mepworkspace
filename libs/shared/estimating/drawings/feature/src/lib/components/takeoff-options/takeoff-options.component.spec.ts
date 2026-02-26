import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DxButtonTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffOptionsComponent } from './takeoff-options.component';

describe('TakeoffOptionsComponent', () => {
  let component: TakeoffOptionsComponent;
  let fixture: ComponentFixture<TakeoffOptionsComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      allActiveDrawings$: of(),
    });
    await TestBed.configureTestingModule({
      declarations: [TakeoffOptionsComponent, DxButtonTestDoubleComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useFactory: () => drawingsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('showSelectSystems$', () => {
    it('showSelectSystems$ should return false if there are no digital drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allActiveDrawings$ = <any>of([{ isDigitalDrawing: false }]);

      const testFixture = TestBed.createComponent(TakeoffOptionsComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(false);
    });

    it('showSelectSystems$ should return true if there are digital drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allActiveDrawings$ = <any>of([{ isDigitalDrawing: true }]);

      const testFixture = TestBed.createComponent(TakeoffOptionsComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });
  });
});
