jest.mock('@hcworkspace/shared/estimating/graphical-takeoff/data-access', () => ({
  SharedGraphicalTakeoffFacade: class SharedGraphicalTakeoffFacade {},
  LinkedViewService: class LinkedViewService {},
}));

import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { ResultsToDraw, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { AISchedule, Designation } from '@hcworkspace/shared/estimating/schedules/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { AutocountDesignationPanelComponent } from './autocount-designation-panel.component';

describe('AutocountDesignationPanelComponent', () => {
  let aiTakeoffDesignationsSignal: WritableSignal<boolean>;
  let takeoffInProgressSignal: WritableSignal<TakeoffInProgress | undefined>;
  let schedulesLoadedSignal: WritableSignal<boolean>;
  let loadedSchedulesSignal: WritableSignal<AISchedule[]>;
  let selectedSearchSignal: WritableSignal<SearchResult | undefined>;
  let selectedEstimateIdSignal: WritableSignal<string>;

  let schedulesApi: SchedulesApi;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let estimatesApi: EstimatesApi;
  let autocountApi: AutocountApi;
  let autocountFacade: AutocountFacade;
  let assemblyFacade: AssemblyFacade;

  const testDesignation: Designation = {
    id: 'designation-1',
    key: 'PANEL-A',
    description: 'Panel A Description',
  };

  const testSchedule: AISchedule = {
    id: 'schedule-1',
    drawingId: 'drawing-1',
    name: 'Test Schedule',
    designations: [testDesignation],
    listCategories: ['Estimating:Designations'],
  };

  const linkedSearchResult = {
    isAutoScheduleDetection: true,
    name: 'PANEL-A',
  } as SearchResult;

  const resultsToDraw = {} as ResultsToDraw;

  beforeEach(async () => {
    jest.resetAllMocks();

    aiTakeoffDesignationsSignal = signal(false);
    takeoffInProgressSignal = signal(undefined as TakeoffInProgress);
    schedulesLoadedSignal = signal(false);
    loadedSchedulesSignal = signal([]);
    selectedSearchSignal = signal(undefined);
    selectedEstimateIdSignal = signal('estimate-1');

    schedulesApi = MockService(SchedulesApi, {
      get schedulesLoaded() {
        return schedulesLoadedSignal;
      },
      get loadedSchedules() {
        return loadedSchedulesSignal;
      },
      loadSchedules: jest.fn(),
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      get aiTakeoffDesignations() {
        return aiTakeoffDesignationsSignal;
      },
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return takeoffInProgressSignal;
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return selectedEstimateIdSignal;
      },
    });

    autocountApi = MockService(AutocountApi, {
      get selectedSearch() {
        return selectedSearchSignal;
      },
      drawAndSaveSearchResults: jest.fn(),
    });

    autocountFacade = MockService(AutocountFacade, {
      closeContext: jest.fn(),
    });
    assemblyFacade = MockService(AssemblyFacade, {
      commitDesignationTakeoff: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [AutocountDesignationPanelComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
        FormsModule,
        MockComponent(WbsSelectComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: SchedulesApi, useFactory: () => schedulesApi },
        { provide: SharedGraphicalTakeoffFeatures, useFactory: () => sharedGraphicalTakeoffFeatures },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AutocountApi, useFactory: () => autocountApi },
        { provide: AutocountFacade, useFactory: () => autocountFacade },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    const fixture = TestBed.createComponent(AutocountDesignationPanelComponent);
    fixture.detectChanges();
    return fixture;
  }

  function setupLinkedItem() {
    aiTakeoffDesignationsSignal.set(true);
    selectedSearchSignal.set(linkedSearchResult);
    loadedSchedulesSignal.set([testSchedule]);
    schedulesLoadedSignal.set(true);
  }

  it('should create', () => {
    const fixture = createComponent();
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('constructor', () => {
    it('should load schedules when designationLinkAutocount is true and schedulesLoaded is false', () => {
      aiTakeoffDesignationsSignal.set(true);
      schedulesLoadedSignal.set(false);
      createComponent();
      expect(schedulesApi.loadSchedules).toHaveBeenCalledWith('estimate-1', [
        ['Estimating:Schedules'],
        ['Estimating:Designations'],
      ]);
    });

    it('should not load schedules when designationLinkAutocount is false', () => {
      aiTakeoffDesignationsSignal.set(false);
      createComponent();
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });

    it('should not load schedules when schedulesLoaded is true', () => {
      aiTakeoffDesignationsSignal.set(true);
      schedulesLoadedSignal.set(true);
      createComponent();
      expect(schedulesApi.loadSchedules).not.toHaveBeenCalled();
    });
  });

  describe('isLinkedItem signal', () => {
    it('should return true when selectedSearch is autoScheduleDetection with a matching designation', () => {
      setupLinkedItem();
      const fixture = createComponent();
      expect(fixture.componentInstance.isLinkedItem()).toBe(true);
    });

    it('should return false when selectedSearch is not autoScheduleDetection', () => {
      aiTakeoffDesignationsSignal.set(true);
      selectedSearchSignal.set({ ...linkedSearchResult, isAutoScheduleDetection: false });
      loadedSchedulesSignal.set([testSchedule]);
      const fixture = createComponent();
      expect(fixture.componentInstance.isLinkedItem()).toBe(false);
    });

    it('should return false when no matching designation is found in schedules', () => {
      aiTakeoffDesignationsSignal.set(true);
      selectedSearchSignal.set({ ...linkedSearchResult, name: 'NO-MATCH' });
      loadedSchedulesSignal.set([testSchedule]);
      const fixture = createComponent();
      expect(fixture.componentInstance.isLinkedItem()).toBe(false);
    });
  });

  describe('linkedItemLoading signal', () => {
    it('should return true when designationLinkAutocount is true and schedulesLoaded is false', () => {
      aiTakeoffDesignationsSignal.set(true);
      schedulesLoadedSignal.set(false);
      const fixture = createComponent();
      expect(fixture.componentInstance.linkedItemLoading()).toBe(true);
    });

    it('should return false when schedulesLoaded is true', () => {
      aiTakeoffDesignationsSignal.set(true);
      schedulesLoadedSignal.set(true);
      const fixture = createComponent();
      expect(fixture.componentInstance.linkedItemLoading()).toBe(false);
    });

    it('should return false when designationLinkAutocount is false', () => {
      aiTakeoffDesignationsSignal.set(false);
      schedulesLoadedSignal.set(false);
      const fixture = createComponent();
      expect(fixture.componentInstance.linkedItemLoading()).toBe(false);
    });
  });

  describe('autoTakeoffInProgress signal', () => {
    it('should return true when takeoffInProgress presentation is none', () => {
      takeoffInProgressSignal.set({ presentation: 'none' } as TakeoffInProgress);
      const fixture = createComponent();
      expect(fixture.componentInstance.autoTakeoffInProgress()).toBe(true);
    });

    it('should return false when takeoffInProgress presentation is primary', () => {
      takeoffInProgressSignal.set({ presentation: 'primary' } as TakeoffInProgress);
      const fixture = createComponent();
      expect(fixture.componentInstance.autoTakeoffInProgress()).toBe(false);
    });

    it('should return false when takeoffInProgress is undefined', () => {
      const fixture = createComponent();
      expect(fixture.componentInstance.autoTakeoffInProgress()).toBe(false);
    });
  });

  describe('useTakeoffDesignation signal', () => {
    it('should initialize to true when isLinkedItem is true', () => {
      setupLinkedItem();
      const fixture = createComponent();
      expect(fixture.componentInstance.useTakeoffDesignation()).toBe(true);
    });

    it('should initialize to false when isLinkedItem is false', () => {
      const fixture = createComponent();
      expect(fixture.componentInstance.useTakeoffDesignation()).toBe(false);
    });
  });

  describe('setUseTakeoffDesignation', () => {
    it('should update useTakeoffDesignation signal to the given value', () => {
      setupLinkedItem();
      const fixture = createComponent();
      const component = fixture.componentInstance;

      component.setUseTakeoffDesignation(false);
      expect(component.useTakeoffDesignation()).toBe(false);

      component.setUseTakeoffDesignation(true);
      expect(component.useTakeoffDesignation()).toBe(true);
    });
  });

  describe('onDrawAndClose', () => {
    it('should call commitDesignationTakeoff immediately when useTakeoffDesignation is true', fakeAsync(() => {
      setupLinkedItem();
      const fixture = createComponent();
      TestBed.flushEffects();

      fixture.componentInstance.onDrawAndClose(resultsToDraw);

      expect(assemblyFacade.commitDesignationTakeoff).toHaveBeenCalledWith(
        resultsToDraw,
        testDesignation.id,
        testDesignation.description
      );
    }));

    it('should close context after takeoff transitions through none when useTakeoffDesignation is true', fakeAsync(() => {
      setupLinkedItem();
      const fixture = createComponent();
      TestBed.flushEffects();

      fixture.componentInstance.onDrawAndClose(resultsToDraw);
      expect(autocountFacade.closeContext).not.toHaveBeenCalled();

      takeoffInProgressSignal.set({ presentation: 'none' } as TakeoffInProgress);
      TestBed.flushEffects();
      expect(autocountFacade.closeContext).not.toHaveBeenCalled();

      takeoffInProgressSignal.set(undefined as TakeoffInProgress);
      TestBed.flushEffects();
      expect(autocountFacade.closeContext).toHaveBeenCalledTimes(1);
    }));

    it('should call drawAndSaveSearchResults and closeContext when useTakeoffDesignation is false', () => {
      const fixture = createComponent();
      fixture.componentInstance.onDrawAndClose(resultsToDraw);

      expect(autocountApi.drawAndSaveSearchResults).toHaveBeenCalledWith(resultsToDraw);
      expect(autocountFacade.closeContext).toHaveBeenCalledTimes(1);
    });
  });

  describe('onDrawAndContinue', () => {
    it('should call commitDesignationTakeoff when useTakeoffDesignation is true', () => {
      setupLinkedItem();
      const fixture = createComponent();
      fixture.componentInstance.onDrawAndContinue(resultsToDraw);

      expect(assemblyFacade.commitDesignationTakeoff).toHaveBeenCalledWith(
        resultsToDraw,
        testDesignation.id,
        testDesignation.description
      );
    });

    it('should call drawAndSaveSearchResults when useTakeoffDesignation is false', () => {
      const fixture = createComponent();
      fixture.componentInstance.onDrawAndContinue(resultsToDraw);

      expect(autocountApi.drawAndSaveSearchResults).toHaveBeenCalledWith(resultsToDraw);
    });
  });

  describe('template', () => {
    it('should hide designation section when designationLinkAutocount is false', () => {
      const fixture = createComponent();
      expect(fixture.debugElement.query(By.css('.wbs-designation-separator'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#autoCountWbsDesignation'))).toBeNull();
    });

    it('should hide designation section when isLinkedItem is false', () => {
      aiTakeoffDesignationsSignal.set(true);
      const fixture = createComponent();
      expect(fixture.debugElement.query(By.css('.wbs-designation-separator'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#autoCountWbsDesignation'))).toBeNull();
    });

    it('should show designation section when designationLinkAutocount and isLinkedItem are true', () => {
      setupLinkedItem();
      const fixture = createComponent();
      expect(fixture.debugElement.query(By.css('.wbs-designation-separator'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#autoCountWbsDesignation'))).not.toBeNull();
    });

    it('should add wbs-designation-card--active class when useTakeoffDesignation is true', () => {
      setupLinkedItem();
      const fixture = createComponent();
      const card = fixture.debugElement.query(By.css('#autoCountWbsDesignation'));
      expect(card.nativeElement.classList).toContain('wbs-designation-card--active');
    });

    it('should not have wbs-designation-card--active class when useTakeoffDesignation is false', () => {
      setupLinkedItem();
      const fixture = createComponent();
      fixture.componentInstance.setUseTakeoffDesignation(false);
      fixture.detectChanges();
      const card = fixture.debugElement.query(By.css('#autoCountWbsDesignation'));
      expect(card.nativeElement.classList).not.toContain('wbs-designation-card--active');
    });

    it('should bind checkbox to useTakeoffDesignation value', fakeAsync(() => {
      setupLinkedItem();
      const fixture = createComponent();
      tick();
      fixture.detectChanges();
      const checkbox = fixture.debugElement.query(By.css('#useTakeoffDesignationCheckbox'));
      expect(checkbox.nativeElement.checked).toBe(true);
    }));

    it('should call setUseTakeoffDesignation when checkbox is toggled', fakeAsync(() => {
      setupLinkedItem();
      const fixture = createComponent();
      tick();
      fixture.detectChanges();
      const component = fixture.componentInstance;
      jest.spyOn(component, 'setUseTakeoffDesignation');

      const checkbox = fixture.debugElement.query(By.css('#useTakeoffDesignationCheckbox'));
      checkbox.nativeElement.click();
      fixture.detectChanges();

      expect(component.setUseTakeoffDesignation).toHaveBeenCalledWith(false);
    }));

    it('should hide designation content when useTakeoffDesignation is false', () => {
      setupLinkedItem();
      const fixture = createComponent();
      fixture.componentInstance.setUseTakeoffDesignation(false);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('.designation-info-table'))).toBeNull();
      expect(fixture.debugElement.query(By.directive(SpinnerDirective))).toBeNull();
    });

    it('should show auto-takeoff spinner when autoTakeoffInProgress is true', () => {
      setupLinkedItem();
      takeoffInProgressSignal.set({ presentation: 'none' } as TakeoffInProgress);
      const fixture = createComponent();
      const spinners = fixture.debugElement.queryAll(By.directive(SpinnerDirective));
      expect(spinners.length).toBeGreaterThanOrEqual(1);
    });

    it('should show loading spinner and hide table when linkedItemLoading is true', () => {
      aiTakeoffDesignationsSignal.set(true);
      selectedSearchSignal.set(linkedSearchResult);
      loadedSchedulesSignal.set([testSchedule]);
      schedulesLoadedSignal.set(false);
      const fixture = createComponent();
      fixture.componentInstance.useTakeoffDesignation.set(true);
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.directive(SpinnerDirective))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('.designation-info-table'))).toBeNull();
    });

    it('should show designation table and wbs-select when useTakeoffDesignation is true and not loading', () => {
      setupLinkedItem();
      const fixture = createComponent();

      expect(fixture.debugElement.query(By.css('.designation-info-table'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('mep-wbs-select'))).not.toBeNull();
    });

    it('should display linkedItemKey and linkedItemDescription in table cells', () => {
      setupLinkedItem();
      const fixture = createComponent();
      const cells = fixture.debugElement.queryAll(By.css('.designation-info-table td'));

      expect(cells[0].nativeElement.textContent.trim()).toBe(testDesignation.key);
      expect(cells[1].nativeElement.textContent.trim()).toBe(testDesignation.description);
    });
  });
});
