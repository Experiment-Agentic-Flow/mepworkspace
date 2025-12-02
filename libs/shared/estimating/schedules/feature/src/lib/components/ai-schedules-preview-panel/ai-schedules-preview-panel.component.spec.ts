import { ScrollingModule } from '@angular/cdk/scrolling';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoDirective } from '@jsverse/transloco';
import { MockComponent, MockModule } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AiSchedulesPreviewPanelComponent } from './ai-schedules-preview-panel.component';
import { By } from '@angular/platform-browser';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { CommonModule } from '@angular/common';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { AiSchedulesPreviewPanelItemComponent } from '../ai-schedules-preview-panel-item/ai-schedules-preview-panel-item.component';


describe('AiSchedulesPreviewPanelComponent   ', () => {
  let component: AiSchedulesPreviewPanelComponent;
  let fixture: ComponentFixture<AiSchedulesPreviewPanelComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesPreviewPanelComponent,
        FeatureToggleModule,
        MockComponent(AiSchedulesPreviewPanelItemComponent),
        MockModule(ScrollingModule),
        CommonModule,
      ],
      providers: [
      ],
    })  
    .overrideComponent(AiSchedulesPreviewPanelComponent, {
      remove: { 
         imports: [
          
        ] 
      },
      add: { 
       imports: [
      ] 
      }
    })
    // Call 2: Handle Providers (Set) - Must be separate!
    .overrideComponent(AiSchedulesPreviewPanelComponent, {
      set: {
        providers: [
        ]
      }
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function initComponent() {
    fixture = TestBed.createComponent(AiSchedulesPreviewPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(initComponent()).toBeTruthy();
  });

  describe('Panel Visibility', () => {
    it('should show the panel when scheduleLoaded is true', () => {
      initComponent();
      component.scheduleLoaded = true;
      component.aiSchedules = [{
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      }];

      fixture.detectChanges();  
      const panelElement = fixture.debugElement.query(By.css('.canvas-layout-left-panel'));
      
      expect(panelElement).toBeTruthy();
    });

    it('should not show the panel when scheduleLoaded is false', () => {
      initComponent();
      component.scheduleLoaded = false;
      component.aiSchedules = [{
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      }];

      fixture.detectChanges();  

      const panelElement = fixture.debugElement.query(By.css('.canvas-layout-left-panel'));
      expect(panelElement).toBeFalsy();
    });
  });
  
});
