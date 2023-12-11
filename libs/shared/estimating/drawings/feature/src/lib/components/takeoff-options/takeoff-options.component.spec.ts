import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DxButtonTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { TakeoffOptionsComponent } from './takeoff-options.component';

describe('TakeoffOptionsComponent', () => {
  let component: TakeoffOptionsComponent;
  let fixture: ComponentFixture<TakeoffOptionsComponent>;

  const drawingsFacadeStub = <any>{
    allDrawings$: of(),
  };

  const drawingsNavigationServiceStub = <any>{
    menuItems$: of([]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffOptionsComponent, DxButtonTestDoubleComponent],
      imports: [HttpClientTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: DrawingsFacade,
          useFactory: () => drawingsFacadeStub,
        },
        {
          provide: DrawingsNavigationService,
          useFactory: () => drawingsNavigationServiceStub,
        },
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
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

      const testFixture = TestBed.createComponent(TakeoffOptionsComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(false);
    });

    it('showSelectSystems$ should return true if there are digital drawings', () => {
      const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);

      const testFixture = TestBed.createComponent(TakeoffOptionsComponent);
      testFixture.detectChanges();
      const component = testFixture.componentInstance;

      const emissions = [];
      component.showSelectSystems$.subscribe((v) => emissions.push(v));

      expect(emissions[0]).toEqual(true);
    });
  });
});
