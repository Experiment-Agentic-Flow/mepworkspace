import { async, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { ScheduleItemsComponent } from './schedule-items.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { StateService } from '../../application-services/state.service';
import { of, BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { DevextremeTestDoublesModule, DxButtonTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { ScheduleItemsNavigationService } from '@hcworkspace/schedule-items';

describe('ScheduleItemsComponent', () => {
  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of(),
      scheduleItemTypes$: of(),
      get anyPendingOptimisticUpdates$() { return of(); },
      loadAll() { },
      saveScheduleItem() { }
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule, RouterTestingModule],
      declarations: [
        ScheduleItemsComponent,
        MockComponent(ScheduleItemsListComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        {
          provide: StateService, useValue: {
            estimateName$: of()
          }
        },
        {
          provide: ScheduleItemsNavigationService,
          useValue: {
            menuEstimateSetupItems$: of([])
          }
        },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ScheduleItemsComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should call exportToExcel() when the export button is clicked', async () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.estimateName$ = of('estimate-name');
    const fixture = TestBed.createComponent(ScheduleItemsComponent);
    const subject = fixture.componentInstance;
    subject.showExportOption$ = of(true);
    fixture.detectChanges();
    const exportSpy = spyOn(subject.scheduleItemsListComponent, 'exportToExcel');
    const exportButton = fixture.debugElement.query(By.css('[data-test="export-button"]')).nativeElement;

    // Act
    exportButton.click();

    // Assert
    expect(exportSpy).toHaveBeenCalled();
  });

  it('should ONLY display the export button when schedule items exist', async () => {
    const scheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    scheduleItemsFacade.scheduleItems$ = new BehaviorSubject([]); // Start with 0 schedule items

    const fixture = TestBed.createComponent(ScheduleItemsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    let exportButton = fixture.debugElement.query(By.css('[data-test="export-button"]'));
    expect(exportButton).toBe(null);

    // Act (schedule item exists)
    scheduleItemsFacade.scheduleItems$.next([{}]);
    fixture.detectChanges();

    // Assert
    exportButton = fixture.debugElement.query(By.css('[data-test="export-button"]'));
    expect(exportButton).not.toBe(null);
  });

  describe('Next:Systems Button', () => {
    it("should be enabled when the component loads", () => {
      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const nextSystemButton = fixture.debugElement.query(By.css("#btnNextSystems")).injector.get(DxButtonTestDoubleComponent);
      expect(nextSystemButton.disabled).toBeFalsy();
    });

    it("should be enabled when there are no optimistic updates pending", () => {
      const testFacade = TestBed.get(ScheduleItemsFacade);
      spyOnProperty(testFacade, 'anyPendingOptimisticUpdates$').and.returnValue(of(false));

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const nextSystemButton = fixture.debugElement.query(By.css("#btnNextSystems")).injector.get(DxButtonTestDoubleComponent);
      expect(nextSystemButton.disabled).toBeFalsy();
    });

    it("should be disabled when there are any optimistic updates pending", () => {
      const testFacade = TestBed.get(ScheduleItemsFacade);
      spyOnProperty(testFacade, 'anyPendingOptimisticUpdates$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const nextSystemButton = fixture.debugElement.query(By.css("#btnNextSystems")).injector.get(DxButtonTestDoubleComponent);
      expect(nextSystemButton.disabled).toBeTruthy();
    });
  });
});
