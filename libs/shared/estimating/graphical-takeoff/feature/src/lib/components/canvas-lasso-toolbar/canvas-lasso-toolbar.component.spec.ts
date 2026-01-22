import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CanvasLassoToolbarComponent } from './canvas-lasso-toolbar.component';
import { LassoToolbarButtonsConfig } from './lasso-toolbar-buttons.config';
import { ToolbarButtonData, ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockService } from 'ng-mocks';

describe('CanvasLassoToolbarComponent', () => {
  let component: CanvasLassoToolbarComponent;
  let fixture: ComponentFixture<CanvasLassoToolbarComponent>;
  let lassoToolbarConfig: LassoToolbarButtonsConfig;

  beforeEach(async () => {
    lassoToolbarConfig = MockService(LassoToolbarButtonsConfig);
    spyOnAllFunctions(lassoToolbarConfig);

    await TestBed.configureTestingModule({
      declarations: [
        CanvasLassoToolbarComponent,
        MockComponent(ToolbarButtonsComponent),
      ],
      providers: [
        { provide: LassoToolbarButtonsConfig, useValue: lassoToolbarConfig },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CanvasLassoToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  spyOnAllFunctions(lassoToolbarConfig);

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize lassoButtonsDataSource with correct buttons', () => {
    const dataSource = component.lassoButtonsDataSource();
    
    expect(dataSource.length).toBe(5);
    expect(dataSource[0]).toBe(lassoToolbarConfig.showHidePreviewPanel);
    expect(dataSource[1]).toBe(lassoToolbarConfig.lasso);
    expect(dataSource[2]).toBe(lassoToolbarConfig.pan);
    expect(dataSource[3]).toBe(lassoToolbarConfig.zoomOut);
    expect(dataSource[4]).toBe(lassoToolbarConfig.zoomIn);
  });
});