import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';
import { DetachedGraphicalTakeoffToolbarComponent } from './detached-graphical-takeoff-toolbar.component';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('DetachedGraphicalTakeoffToolbarComponent', () => {
  let component: DetachedGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<DetachedGraphicalTakeoffToolbarComponent>;
  let toolbarButtonsConfig: ToolbarButtonsConfig;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let stateService: StateService;

  beforeEach(async () => {
    toolbarButtonsConfig = {
      pointText: {},
      crosshair: {},
      polar: {},
      polygon: {},
      rectangle: {},
      circle: {},
      note: {},
      arrow: {},
      lineHighlighter: {},
      freehandHighlighter: {},
      pen: {},
      dimension: {},
      lengthTakeoff: {},
      manualCountTakeoff: {},
      areaTakeoff: {},
      image: {},
    } as ToolbarButtonsConfig;

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      areaTool: signal(true),
    });

    stateService = {
      enableTrimbleConnectProjects$: of(true),
    } as StateService;

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
      ],
      declarations: [DetachedGraphicalTakeoffToolbarComponent, MockComponent(ToolbarButtonsComponent)],
      providers: [
        { provide: ToolbarButtonsConfig, useValue: toolbarButtonsConfig },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DetachedGraphicalTakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  describe('init', () => {
    it('should create', () => {
      expect(createComponent()).toBeTruthy();
    });

    it('should initialize modeButtonsDataSource correctly', () => {
      createComponent();
      expect(component.modeButtonsDataSource).toEqual([
        toolbarButtonsConfig.pointText,
        toolbarButtonsConfig.crosshair,
        toolbarButtonsConfig.polar,
      ]);
    });

    it('should initialize nonTakeoffButtonsDataSource correctly', () => {
      createComponent();
      expect(component.nonTakeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.polygon,
        toolbarButtonsConfig.rectangle,
        toolbarButtonsConfig.circle,
        toolbarButtonsConfig.note,
        toolbarButtonsConfig.arrow,
        toolbarButtonsConfig.lineHighlighter,
        toolbarButtonsConfig.freehandHighlighter,
        toolbarButtonsConfig.pen,
        toolbarButtonsConfig.dimension,
        toolbarButtonsConfig.image,
      ]);
    });

    it('should initialize takeoffButtonsDataSource correctly', () => {
      createComponent();
      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.areaTakeoff,
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not include areaTakeoff button when the area tool feature is disabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'areaTool').mockImplementation(signal(false));
      createComponent();
      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not include image button when enableImageTool  is disabled', () => {
      stateService.enableTrimbleConnectProjects$ = of(false);
      createComponent();
      expect(component.nonTakeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.polygon,
        toolbarButtonsConfig.rectangle,
        toolbarButtonsConfig.circle,
        toolbarButtonsConfig.note,
        toolbarButtonsConfig.arrow,
        toolbarButtonsConfig.lineHighlighter,
        toolbarButtonsConfig.freehandHighlighter,
        toolbarButtonsConfig.pen,
        toolbarButtonsConfig.dimension,
      ]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from observable collections', () => {
      createComponent();
      const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
