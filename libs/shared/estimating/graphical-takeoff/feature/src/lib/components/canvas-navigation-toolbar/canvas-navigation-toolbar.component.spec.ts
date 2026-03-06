import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import { MockComponent, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { CanvasNavigationToolbarComponent } from './canvas-navigation-toolbar.component';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';
import { ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('CanvasNavigationToolbarComponent', () => {
  let component: CanvasNavigationToolbarComponent;
  let fixture: ComponentFixture<CanvasNavigationToolbarComponent>;

  let navigationToolbarButtonsConfig: NavigationToolbarButtonsConfig;

  beforeEach(async () => {
    navigationToolbarButtonsConfig = MockService(NavigationToolbarButtonsConfig, {
      annotationFiltersPanel: { dataTestId: 'annotationFiltersPanel' } as ToolbarButtonData,
      drawingsPanel: { dataTestId: 'drawingsPanel' } as ToolbarButtonData,
      viewsPanel: { dataTestId: 'viewsPanel' } as ToolbarButtonData,
      actualSize: { dataTestId: 'actualSize' } as ToolbarButtonData,
      fitToWindow: { dataTestId: 'fitToWindow' } as ToolbarButtonData,
      pan: { dataTestId: 'pan' } as ToolbarButtonData,
      rotateDrawingLeft: { dataTestId: 'rotateDrawingLeft' } as ToolbarButtonData,
      rotateDrawingRight: { dataTestId: 'rotateDrawingRight' } as ToolbarButtonData,
      select: { dataTestId: 'select' } as ToolbarButtonData,
      zoomIn: { dataTestId: 'zoomIn' } as ToolbarButtonData,
      zoomOut: { dataTestId: 'zoomOut' } as ToolbarButtonData,
    });
    spyOnAllFunctions(navigationToolbarButtonsConfig);

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        CanvasNavigationToolbarComponent,
        MockComponent(ToolbarButtonsComponent),
        MockComponent(SvgIconComponent),
      ],
      providers: [
        { provide: NavigationToolbarButtonsConfig, useValue: navigationToolbarButtonsConfig },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasNavigationToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should set navButtonsDataSource depending on input isInDrawingCompareMode', () => {
    createComponent();

    // isInDrawingCompareMode === false
    expect(component.navButtonsDataSource()).toEqual([
      navigationToolbarButtonsConfig.drawingsPanel,
      navigationToolbarButtonsConfig.select,
      navigationToolbarButtonsConfig.pan,
      navigationToolbarButtonsConfig.zoomIn,
      navigationToolbarButtonsConfig.zoomOut,
      navigationToolbarButtonsConfig.actualSize,
      navigationToolbarButtonsConfig.fitToWindow,
      navigationToolbarButtonsConfig.annotationFiltersPanel,
      navigationToolbarButtonsConfig.viewsPanel,
      navigationToolbarButtonsConfig.rotateDrawingLeft,
      navigationToolbarButtonsConfig.rotateDrawingRight,
    ]);

    fixture.componentRef.setInput('isInDrawingCompareMode', true);
    fixture.detectChanges();
    expect(component.navButtonsDataSource()).toEqual([
      navigationToolbarButtonsConfig.select,
      navigationToolbarButtonsConfig.pan,
      navigationToolbarButtonsConfig.zoomIn,
      navigationToolbarButtonsConfig.zoomOut,
    ]);
  });

  it('should set navButtonsDataSource depending on input isInDrawingCompareMode and detachedMode = false', () => {
    createComponent();

    // isInDrawingCompareMode === false
    // detachedMode === false
    expect(component.navButtonsDataSource()).toEqual([
      navigationToolbarButtonsConfig.drawingsPanel,
      navigationToolbarButtonsConfig.select,
      navigationToolbarButtonsConfig.pan,
      navigationToolbarButtonsConfig.zoomIn,
      navigationToolbarButtonsConfig.zoomOut,
      navigationToolbarButtonsConfig.actualSize,
      navigationToolbarButtonsConfig.fitToWindow,
      navigationToolbarButtonsConfig.annotationFiltersPanel,
      navigationToolbarButtonsConfig.viewsPanel,
      navigationToolbarButtonsConfig.rotateDrawingLeft,
      navigationToolbarButtonsConfig.rotateDrawingRight,
    ]);
  });

  it('should set navButtonsDataSource depending on input isInDrawingCompareMode and detachedMode = true', () => {
    createComponent();

    // isInDrawingCompareMode === false
    // detachedMode === true

    fixture.componentRef.setInput('detachedMode', true);
    fixture.detectChanges();
    expect(component.navButtonsDataSource()).toEqual([
      navigationToolbarButtonsConfig.drawingsPanel,
      navigationToolbarButtonsConfig.select,
      navigationToolbarButtonsConfig.pan,
      navigationToolbarButtonsConfig.zoomIn,
      navigationToolbarButtonsConfig.zoomOut,
      navigationToolbarButtonsConfig.actualSize,
      navigationToolbarButtonsConfig.fitToWindow,
      navigationToolbarButtonsConfig.viewsPanel,
      navigationToolbarButtonsConfig.rotateDrawingLeft,
      navigationToolbarButtonsConfig.rotateDrawingRight,
    ]);
  });
});
