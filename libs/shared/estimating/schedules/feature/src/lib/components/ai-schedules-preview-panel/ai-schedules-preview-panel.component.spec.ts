import { ScrollingModule } from '@angular/cdk/scrolling';
import { signal, SimpleChange, SimpleChanges, WritableSignal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsApiService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectDrawingsDropdownFoldersComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of } from 'rxjs';
import { AiSchedulesPreviewPanelComponent } from './ai-schedules-preview-panel.component';
import { AiSchedulesPreviewGridComponent } from '../ai-schedules-preview-grid/ai-schedules-preview-grid.component';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { By } from '@angular/platform-browser';

describe('AiDesignationsPreviewPanelComponent  ', () => {
  let component: AiSchedulesPreviewPanelComponent;
  let fixture: ComponentFixture<AiSchedulesPreviewPanelComponent>;
  let SchedulesFacade: SchedulesFacade;
  let selectedDrawingSignal: WritableSignal<Drawing>;
  let aiSchedulesSignal: WritableSignal<AISchedule[]>;

  beforeEach(async () => {
    selectedDrawingSignal = signal(null);
    aiSchedulesSignal = signal([]);

    SchedulesFacade = MockService(SchedulesFacade, {
      aiSchedules: aiSchedulesSignal,
      aiSelectedDrawing: selectedDrawingSignal,
    });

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
        RouterTestingModule,
        FormsModule,
        MockModule(ScrollingModule),
      ],
      declarations: [AiSchedulesPreviewPanelComponent, MockComponent(AiSchedulesPreviewGridComponent)],
      providers: [{ provide: SchedulesFacade, useValue: SchedulesFacade }],
    }).compileComponents();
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

  describe('On Selected Drawing change', () => {
    it('should show the schedule grid and Schedule name if schedule loaded is true', () => {
      initComponent();
      component.scheduleLoaded = true;
      component.currentSchedule = {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      };
      fixture.detectChanges();

      const previewPanel = fixture.debugElement.query(By.css('#ai-designations-preview-panel'));

      expect(previewPanel).toBeTruthy();
    });

    it('should not show the schedule grid and Schedule name if schedule loaded is false', () => {
      initComponent();
      component.scheduleLoaded = false;
      component.currentSchedule = {
        id: '1',
        name: 'Schedule 1',
        drawingId: '1234',
        designations: [{ id: '1', description: 'Designation 1' }],
      };
      fixture.detectChanges();

      const previewPanel = fixture.debugElement.query(By.css('#ai-designations-preview-panel'));

      expect(previewPanel).toBeFalsy();
    });
  });
});
