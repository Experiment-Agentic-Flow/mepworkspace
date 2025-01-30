import { ComponentFixture, TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ToolbarButtonData, ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { CanvasNavigationToolbarComponent } from './canvas-navigation-toolbar.component';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';

describe('CanvasNavigationToolbarComponent', () => {
  let component: CanvasNavigationToolbarComponent;
  let fixture: ComponentFixture<CanvasNavigationToolbarComponent>;

  let navigationToolbarButtonsConfig: NavigationToolbarButtonsConfig;

  beforeEach(async () => {
    navigationToolbarButtonsConfig = MockService(NavigationToolbarButtonsConfig, {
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
        MockModule(AngularSvgIconModule.forRoot()),
      ],
      declarations: [CanvasNavigationToolbarComponent, MockComponent(ToolbarButtonsComponent)],
      providers: [{ provide: NavigationToolbarButtonsConfig, useValue: navigationToolbarButtonsConfig }],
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
      navigationToolbarButtonsConfig.select,
      navigationToolbarButtonsConfig.pan,
      navigationToolbarButtonsConfig.zoomIn,
      navigationToolbarButtonsConfig.zoomOut,
      navigationToolbarButtonsConfig.actualSize,
      navigationToolbarButtonsConfig.fitToWindow,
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

  describe('onViewsSelected', () => {
    it('should toggle the viewsActive state and emit a viewsSelected event and set filterActive to false', () => {
      createComponent();

      const emitSpy = jest.spyOn(component.viewsSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onViewsSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFilterSelected', () => {
    it('should toggle the filterActive state and emit a filterSelected event and set viewsActive to false', () => {
      createComponent();

      const emitSpy = jest.spyOn(component.filterSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onFilterSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('onDrawingsSelected', () => {
    it('should toggle the drawingsActive state and emit a drawingsSelected event and set drawingsActive to false', () => {
      createComponent();

      const emitSpy = jest.spyOn(component.drawingsSelected, 'emit');

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.onDrawingsSelected();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('deselectFiltersAndViews', () => {
    it('should deselect both the filter and view button', () => {
      createComponent();

      component.drawingsActive = true;
      component.filterActive = true;
      component.viewsActive = true;

      component.deselectFiltersAndViews();

      expect(component.drawingsActive).toBe(false);
      expect(component.filterActive).toBe(false);
      expect(component.viewsActive).toBe(false);
    });
  });
});
