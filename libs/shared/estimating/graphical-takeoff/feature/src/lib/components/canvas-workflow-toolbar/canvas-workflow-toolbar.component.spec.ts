import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { CanvasWorkflowToolbarComponent } from './canvas-workflow-toolbar.component';
import { WorkflowToolbarButtonsConfig } from './workflow-toolbar-buttons.config';
import { ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

describe('CanvasWorkflowToolbarComponent', () => {
  let component: CanvasWorkflowToolbarComponent;
  let fixture: ComponentFixture<CanvasWorkflowToolbarComponent>;
  let customWorkflowToolbarButtonsSignal = signal<ToolbarButtonData[]>([]);

  let featureFlagsApi: FeatureFlagsApi;
  let workflowToolbarButtonsConfig: WorkflowToolbarButtonsConfig;
  let sharedGraphicalTakeoffConfig: SharedGraphicalTakeoffConfig;

  beforeEach(async () => {
    customWorkflowToolbarButtonsSignal = signal<ToolbarButtonData[]>([]);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(true)),
    });

    sharedGraphicalTakeoffConfig = MockService(SharedGraphicalTakeoffConfig, {
      customWorkflowToolbarButtons: customWorkflowToolbarButtonsSignal,
    });

    workflowToolbarButtonsConfig = MockService(WorkflowToolbarButtonsConfig, {
      autoCount: { dataTestId: 'autoCount' } as ToolbarButtonData,
      drawingCompare: { dataTestId: 'drawingCompare' } as ToolbarButtonData,
      renameCurrentDrawing: { dataTestId: 'renameCurrentDrawing' } as ToolbarButtonData,
      manageLayers: { dataTestId: 'manageLayers' } as ToolbarButtonData,
    });
    spyOnAllFunctions(workflowToolbarButtonsConfig);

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
      declarations: [CanvasWorkflowToolbarComponent, MockComponent(ToolbarButtonsComponent)],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: WorkflowToolbarButtonsConfig, useValue: workflowToolbarButtonsConfig },
        { provide: SharedGraphicalTakeoffConfig, useValue: sharedGraphicalTakeoffConfig },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasWorkflowToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should set navButtonsDataSources depending on autocount feature flag', () => {
    const enableAutoCountTool = signal(false);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flagName) => {
      if (flagName === 'TruEst_LC_AutoCount') {
        return enableAutoCountTool;
      }
      return signal(false);
    });

    createComponent();

    expect(component.navButtonsDataSources()).toEqual([
      [workflowToolbarButtonsConfig.annotationDetails],
      [workflowToolbarButtonsConfig.drawingCompare, workflowToolbarButtonsConfig.renameCurrentDrawing],
      [workflowToolbarButtonsConfig.manageLayers],
    ]);

    enableAutoCountTool.set(true);

    expect(component.navButtonsDataSources()).toEqual([
      [workflowToolbarButtonsConfig.annotationDetails],
      [
        workflowToolbarButtonsConfig.autoCount,
        workflowToolbarButtonsConfig.drawingCompare,
        workflowToolbarButtonsConfig.renameCurrentDrawing,
      ],
      [workflowToolbarButtonsConfig.manageLayers],
    ]);
  });

  it('should set navButtonsDataSources depending on custom workflow toolbar buttons are available', () => {
    createComponent();

    expect(component.navButtonsDataSources()).toEqual([
      [workflowToolbarButtonsConfig.annotationDetails],
      [
        workflowToolbarButtonsConfig.autoCount,
        workflowToolbarButtonsConfig.drawingCompare,
        workflowToolbarButtonsConfig.renameCurrentDrawing,
      ],
      [workflowToolbarButtonsConfig.manageLayers],
    ]);

    const customToolbarButton1 = { dataTestId: 'customToolbarButton1' } as ToolbarButtonData;
    const customToolbarButton2 = { dataTestId: 'customToolbarButton2' } as ToolbarButtonData;
    customWorkflowToolbarButtonsSignal.set([customToolbarButton1, customToolbarButton2]);

    expect(component.navButtonsDataSources()).toEqual([
      [workflowToolbarButtonsConfig.annotationDetails],
      [customToolbarButton1, customToolbarButton2],
      [
        workflowToolbarButtonsConfig.autoCount,
        workflowToolbarButtonsConfig.drawingCompare,
        workflowToolbarButtonsConfig.renameCurrentDrawing,
      ],
      [workflowToolbarButtonsConfig.manageLayers],
    ]);
  });
});
