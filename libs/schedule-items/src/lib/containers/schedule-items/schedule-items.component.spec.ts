import { waitForAsync, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { ScheduleItemsComponent} from './schedule-items.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ScheduleItemsListComponent } from '../../components/schedule-items-list/schedule-items-list.component';
import { StateService } from '../../application-services/state.service';
import { of, BehaviorSubject } from 'rxjs';
import { By } from '@angular/platform-browser';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { DevextremeTestDoublesModule, DxButtonTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { ScheduleItemsNavigationService } from '@hcworkspace/schedule-items';
import { Component, Directive, HostListener, Input } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { Routes } from '@angular/router';

@Directive({
  selector: '[routerLink]'
})
export class RouterLinkDirectiveStub {
  // tslint:disable-next-line: no-input-rename
  @Input('routerLink') linkParams: any;
  navigatedTo: any = null;

  @HostListener('click')
  onClick() {
    this.navigatedTo = this.linkParams;
  }
}

export function clickButton(fixture: ComponentFixture<any>, selector: string) {
  const button: HTMLButtonElement = fixture.debugElement.query(By.css(selector)).nativeElement;
  button.click();
  fixture.detectChanges(); 
}

@Component({ template: '' })
class FakeComponent { }

describe('ScheduleItemsComponent', () => {
  const routes: Routes = [
    { path: 'ticksheet', component: FakeComponent },
    { path: 'takeoff', component: FakeComponent },
    { path: 'estimate-setup/systems', component: FakeComponent }
  ];

  beforeEach(waitForAsync(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of(),
      scheduleItemTypes$: of(),
      get anyPendingOptimisticEdits$() { return of(); },
      loadAll() { },
      saveScheduleItem() { }
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule, RouterTestingModule.withRoutes(routes)],
      declarations: [
        ScheduleItemsComponent,
        MockComponent(ScheduleItemsListComponent),
        RouterLinkDirectiveStub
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
            menuEstimateSetupItems$: of([]),
            menuItems$: of([])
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
    const stateService = TestBed.inject(StateService);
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
    const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
    const exportItemsComponent = new BehaviorSubject<any>([]);;
    scheduleItemsFacade.scheduleItems$ = exportItemsComponent.asObservable(); // Start with 0 schedule items

    const fixture = TestBed.createComponent(ScheduleItemsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    let exportButton = fixture.debugElement.query(By.css('[data-test="export-button"]'));
    expect(exportButton).toBe(null);

    // Act (schedule item exists)
    exportItemsComponent.next(<any>[{}]);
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

    it("should be enabled when there are no optimistic edits pending", () => {
      const testFacade = TestBed.inject(ScheduleItemsFacade);
      spyOnProperty(testFacade, 'anyPendingOptimisticEdits$').and.returnValue(of(false));

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const nextSystemButton = fixture.debugElement.query(By.css("#btnNextSystems")).injector.get(DxButtonTestDoubleComponent);
      expect(nextSystemButton.disabled).toBeFalsy();
    });

    it("should be disabled when there are any optimistic edits pending", () => {
      const testFacade = TestBed.inject(ScheduleItemsFacade);
      spyOnProperty(testFacade, 'anyPendingOptimisticEdits$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const nextSystemButton = fixture.debugElement.query(By.css("#btnNextSystems")).injector.get(DxButtonTestDoubleComponent);
      expect(nextSystemButton.disabled).toBeTruthy();
    });

    it('should navigate to the location specified by the navigation service for Systems ("/systems") menu item.', fakeAsync(() => {
      const navService = TestBed.inject(ScheduleItemsNavigationService);
      navService.menuEstimateSetupItems$ = of([<any>{ id: "estimateSetupSystems", text: 'Systems menu item', link: 'estimate-setup/systems' }]);
      navService.hideSystems$ = of(false);

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      fixture.detectChanges();

      clickButton(fixture, '#btnNextSystems');

      const link = fixture.debugElement.query(By.css('#btnNextSystems'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/estimate-setup/systems']);
    }));
  });

  describe('Next: Begin Takeoff', () => {
    it('should navigate to the location specified by the navigation service for Takeoff ("/takeoff") menu item.', fakeAsync(() => {
      const navService = TestBed.inject(ScheduleItemsNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Takeoff menu item', link: '/takeoff' }]);
      navService.hideSystems$ = of(true);

      const fixture = TestBed.createComponent(ScheduleItemsComponent);

      fixture.detectChanges();

      clickButton(fixture, '#btnNextTakeOff');

      const link = fixture.debugElement.query(By.css('#btnNextTakeOff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/takeoff']);
    }));

    it('should navigate to the location specified by the navigation service for Takeoff ("/ticksheet") menu item.', fakeAsync(() => {
      const navService = TestBed.inject(ScheduleItemsNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Ticksheet menu item', link: '/ticksheet' }]);
      navService.hideSystems$ = of(true);

      const fixture = TestBed.createComponent(ScheduleItemsComponent);
      fixture.detectChanges();

      clickButton(fixture, '#btnNextTakeOff');
      const link = fixture.debugElement.query(By.css('#btnNextTakeOff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/ticksheet']);
    }));
  });
});
