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
import { AiDesignationsPreviewPanelComponent   } from './ai-designations-preview-panel.component';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AiDesignationsPreviewGridComponent } from '../ai-designations-preview-grid/ai-designations-preview-grid.component';
import { AISchedule } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('AiDesignationsPreviewPanelComponent  ', () => {
  let component: AiDesignationsPreviewPanelComponent  ;
  let fixture: ComponentFixture<AiDesignationsPreviewPanelComponent>;
  let aiDesignationsFacade: AiDesignationsFacade;
  let selectedDrawingSignal: WritableSignal<Drawing>;
  let aiSchedulesSignal: WritableSignal<AISchedule[]>;

  beforeEach(async () => {
    selectedDrawingSignal = signal(null);
    aiSchedulesSignal = signal([]);

   aiDesignationsFacade = MockService(AiDesignationsFacade, {
      aiSchedules: aiSchedulesSignal,
      aiSelectedDrawing: selectedDrawingSignal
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
      declarations: [
        AiDesignationsPreviewPanelComponent  ,
        MockComponent(AiDesignationsPreviewGridComponent),
      ],
      providers: [
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function initComponent() {
    fixture = TestBed.createComponent(AiDesignationsPreviewPanelComponent  );
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(initComponent()).toBeTruthy();
  });

  describe('On Selected Drawing change', () => {
    it('should set designations, schedule name and schedule loaded to true if selectedDrawing and aischedules is truthy', () => {
      selectedDrawingSignal.set(null);  
      aiSchedulesSignal.set([{ id: '1', name: 'Schedule 1', drawingId: '1234', designations: [{ id: '1', description: 'Designation 1' }]}]);

      initComponent();

      selectedDrawingSignal.set(<any>{ id: '1234' });

      fixture.detectChanges();

      expect(component.designations).toEqual([{ id: '1', description: 'Designation 1' }]);
      expect(component.scheduleName).toEqual('Schedule 1');
      expect(component.scheduleLoaded).toBe(true);
    });

     it('should not set designations, schedule name and schedule loaded to true if selectedDrawing is null', () => {
      selectedDrawingSignal.set(null);  
      aiSchedulesSignal.set([{ id: '1', name: 'Schedule 1', drawingId: '1234', designations: [{ id: '1', description: 'Designation 1' }]}]);

      initComponent();

      selectedDrawingSignal.set(null);

      fixture.detectChanges();

      expect(component.designations).toEqual([]);
      expect(component.scheduleName).toEqual('');
      expect(component.scheduleLoaded).toBe(false);
    });
  });

});
