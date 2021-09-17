import { waitForAsync, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { PicklistComponent, } from './picklist.component';
import { Input, Component, Directive, HostListener } from '@angular/core';
import { of, BehaviorSubject } from 'rxjs';
import { DevextremeTestDoublesModule, DxButtonTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { ComponentFixture } from '@angular/core/testing';

import { PicklistNavigationService } from '../../services/picklist-navigation.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { DiscriminatorIndustry, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import {
  ApplicationSettingsFacade,
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService
} from '@hcworkspace/application-settings';
import { PicklistsFacade, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/hcui/picklist/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { StateService } from '@hcworkspace/hcui/picklist/data-access';
import { EMPTY } from 'rxjs';

@Component({ selector: 'mep-systemhost', template: '' })
class MeppicklistDoubleComponent {
  @Input() beforeSavingSystem;
  @Input() tenantPicklistsForEstimate;
  @Input() nextAvailableColor;
  @Input() estimateIndustry;
}

@Component({ selector: 'mep-systemhostlist', template: '' })
class MepSystemHostListDoubleComponent {
  @Input() systemsForEstimate;
  @Input() tenantPicklistsForEstimate;
  @Input() inAddMode;
  @Input() selectedScheduleItems;
  @Input() estimateIndustry;
}

@Component({ selector: 'mep-assign-schedule', template: '' })
class AssignScheduleDoubleComponent { }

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

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

@Component({ template: '' })
class FakeComponent { }

const scheduleItemsFacadeStub = <any>{
  SelectedScheduleItems$: of([]),
  unassignedScheduleItems$: of([]),
  resetUnassignedScheduleItems: () => { }
};

const applicationSettingsFacade: ApplicationSettingsFacade = <any>{
  companySettings$: of(<any>{ region: 'US' })
};

const appSettingsConfig: ApplicationSettingsConfig = <any>{
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
};

const picklistStateServiceStub = <any>{
  isUkLicenseFlag$: EMPTY,
  isCHLicenseFlag$: EMPTY,
  featureNewApplicationNavigation$: EMPTY
};

describe('PicklistComponent', () => {
  let router: Router;

  const routes: Routes = [
    { path: '', redirectTo: 'scheduleitems', pathMatch: 'full' },
    { path: 'scheduleitems', component: FakeComponent },
    { path: 'drawings', component: FakeComponent },
    { path: 'takeoff-link', component: FakeComponent },
    { path: 'ticksheet', component: FakeComponent },
    { path: 'takeoff', component: FakeComponent }
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule, RouterTestingModule.withRoutes(routes)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        {
          provide: PicklistsFacade,
          useValue: {
            creating$: of(false),
            allPicklists$: of([]),
            allPicklistsForTenant$: of([]),
            isModifyingSystem$: new BehaviorSubject(false),
            setIsModifyingSystem(arg: boolean) {
              this.isModifyingSystem$.next(arg);
            },
            createSystem() { }
          }
        },
        {
          provide: PicklistNavigationService,
          useValue: {
            menuItems$: of([])
          }
        },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        {
          provide: EstimatesFacade,
          useValue: {
            selectedEstimate$: of({
              industry: DiscriminatorIndustry.Mechanical
            })
          }
        },
        { provide: StateService, useFactory: () => picklistStateServiceStub }
      ],
      declarations: [
        PicklistComponent,
        MeppicklistDoubleComponent,
        MepSystemHostListDoubleComponent,
        BusyStubDirective,
        RouterLinkDirectiveStub,
        FakeComponent,
        AssignScheduleDoubleComponent
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    router.initialNavigation();
  }));

  it('should set buttons on add system', () => {
    const component = TestBed.createComponent(PicklistComponent).componentInstance;
    component.addSystem();
    expect(component.newSystemAddVisible).toBe(true);
  });

  it('should set buttons on cancel system', () => {
    const component = TestBed.createComponent(PicklistComponent).componentInstance;
    component.newSystemAddVisible = true;
    component.onCancelNewSystem();
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should save system on delete', () => {
    const fixture = TestBed.createComponent(PicklistComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.newSystemAddVisible = true;
    component.onDeleteNewSystemForEstimate(<SystemSetupViewModel>{});
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should delete system for estimate', () => {
    const pickListFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
    pickListFacade.deleteSystem = jasmine.createSpy('deleteSystem');
    pickListFacade.allPicklists$ = of(undefined)
    const fixture = TestBed.createComponent(PicklistComponent);
    const component = fixture.componentInstance;
    component.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{ id: 'pkp' }];
    fixture.detectChanges();

    component.onDeleteSystemForEstimate('pkp');

    expect(pickListFacade.deleteSystem).toHaveBeenCalled();
  });

  describe('onSaveNewSystem', () => {
    it('should save the system when new system passed', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const pickListFacade = TestBed.inject(PicklistsFacade);
      pickListFacade.createSystem = jasmine.createSpy('createSystem');
      component.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{ id: '1' }];

      component.onSaveNewSystem(<SystemSetupViewModel>{ id: '2' });

      expect(pickListFacade.createSystem).toHaveBeenCalledWith([
        <SystemSetupViewModel>{ id: '1' },
        <SystemSetupViewModel>{ id: '2' }
      ]);
      expect(component.newSystemAddVisible).toBeFalsy();
    });

    it('should not save the system when passed existing system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const pickListFacade = TestBed.inject(PicklistsFacade);
      pickListFacade.createSystem = jasmine.createSpy('createSystem');
      component.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{ id: '1' }];

      component.onSaveNewSystem(<SystemSetupViewModel>{ id: '1' });

      expect(pickListFacade.createSystem).toHaveBeenCalledWith([<SystemSetupViewModel>{ id: '1' }]);
      expect(component.newSystemAddVisible).toBeFalsy();
    });
  });

  describe('Begin Takeoff Button', () => {
    it('should be enabled if the estimate has systems, is not saving/deleting, and has no unassigned schedule items', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const schedItemsFacade = TestBed.inject(ScheduleItemsFacade);
      schedItemsFacade.unassignedScheduleItems$ = of([]); // no unassigned schedule items
      fixture.detectChanges();
      fixture.componentInstance.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{}]; // has system
      fixture.componentInstance.canAddNewSystem$ = of(true); // saving/deleting done
      fixture.detectChanges();

      // Assert
      const nextButton = fixture.debugElement
        .query(By.css('#btnBeginTakeoff'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(nextButton.disabled).toBeFalsy();
    });

    it('should be disabled if the estimate has unassigned schedule items', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const schedItemsFacade = TestBed.inject(ScheduleItemsFacade);
      schedItemsFacade.unassignedScheduleItems$ = of(<any>[{}]); // HAS unassigned schedule items
      fixture.detectChanges();
      fixture.componentInstance.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{}];
      fixture.componentInstance.canAddNewSystem$ = of(true);
      fixture.detectChanges();

      // Assert
      const nextButton = fixture.debugElement
        .query(By.css('#btnBeginTakeoff'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(nextButton.disabled).toBeTruthy();
    });

    it('should be disabled if the estimate has no system(s)', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const schedItemsFacade = TestBed.inject(ScheduleItemsFacade);
      schedItemsFacade.unassignedScheduleItems$ = of([]);
      fixture.detectChanges();
      fixture.componentInstance.systemSetupViewModelsForEstimateCopy = []; // has NO system(s)
      fixture.componentInstance.canAddNewSystem$ = of(true);
      fixture.detectChanges();

      // Assert
      const nextButton = fixture.debugElement
        .query(By.css('#btnBeginTakeoff'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(nextButton.disabled).toBeTruthy();
    });

    it('should be disabled if the estimate is saving/deleting', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const schedItemsFacade = TestBed.inject(ScheduleItemsFacade);
      schedItemsFacade.unassignedScheduleItems$ = of([]);
      fixture.detectChanges();
      fixture.componentInstance.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{}];
      fixture.componentInstance.canAddNewSystem$ = of(false); // saving/deleting NOT done
      fixture.detectChanges();

      // Assert
      const nextButton = fixture.debugElement
        .query(By.css('#btnBeginTakeoff'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(nextButton.disabled).toBeTruthy();
    });
  });

  describe('Card Body Text Visibility', () => {
    it('should set isRegionUSCA to true if the region is in North America', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: 'US' });

      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isRegionUSCA).toBeTruthy();
    });

    it('should set isRegionUSCA to false if the region is NOT in North America', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: 'UK' });

      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isRegionUSCA).toBeFalsy();
    });

    it('should not show Card Body Text if isRegionUSCA is true', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: 'US' });

      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      const cardBodyText = fixture.debugElement.query(By.css('#txtSystemPicklists'));

      expect(subject.isRegionUSCA).toBeTruthy();
      expect(cardBodyText).toBeFalsy();
    });

    it('should show Card Body Text if isRegionUSCA is false', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ region: 'UK' });

      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      const cardBodyText = fixture.debugElement.query(By.css('#txtSystemPicklists'));

      expect(subject.isRegionUSCA).toBeFalsy();
      expect(cardBodyText).toBeTruthy();
    });
  });

  describe('Add New System Button', () => {
    it('should be enabled when the component loads', () => {
      const fixture = TestBed.createComponent(PicklistComponent);

      // Act
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeFalsy();
    });

    it('should be disabled when the user clicks to add a new system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      // Act
      subject.addSystem();
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeTruthy();
    });

    it('should be enabled when the user clicks to cancel the adding of a new system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.addSystem();
      fixture.detectChanges();

      // Act
      subject.onCancelNewSystem();
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeFalsy();
    });

    it('should be disabled when the user clicks to edit an existing system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      // Act
      subject.onUpdating(true);
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeTruthy();
    });

    it('should be enabled when the user clicks to cancel editing of a new system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.onUpdating(true);
      fixture.detectChanges();

      // Act
      subject.onUpdating(false);
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeFalsy();
    });

    it('should cancel all update when new add system is visible', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.systemSetupViewModelsForEstimateCopy = [
        <SystemSetupViewModel>{ id: '1', update: true },
        <SystemSetupViewModel>{ id: '1', update: false }
      ];
      component.newSystemAddVisible = true;

      component.onUpdating(true);

      expect(component.systemSetupViewModelsForEstimateCopy.every(system => !system.update)).toBeTruthy();
    });

    it('should be enabled after a system has been saved', () => {
      const pickListFacade = TestBed.inject(PicklistsFacade);
      const creatingSource = new BehaviorSubject(false);
      pickListFacade.creating$ = creatingSource.asObservable();

      const fixture = TestBed.createComponent(PicklistComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.addSystem();
      fixture.detectChanges();

      // Act
      creatingSource.next(true);
      creatingSource.next(false);
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeFalsy();
    });

    it('should be enabled after a system has been deleted', () => {
      const pickListFacade = TestBed.inject(PicklistsFacade);
      const allPicklistSource = new BehaviorSubject([]);
      pickListFacade.allPicklists$ = allPicklistSource.asObservable();

      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();

      // Act
      allPicklistSource.next([{}, {}]);
      allPicklistSource.next([{}]);
      fixture.detectChanges();

      // Assert
      const addSystemButton = fixture.debugElement
        .query(By.css('#btnAddSystem'))
        .injector.get(DxButtonTestDoubleComponent);
      expect(addSystemButton.disabled).toBeFalsy();
    });
  });

  describe('Next Button', () => {
    it('should navigate to the location specified by the navigation service for Takeoff ("/takeoff") menu item.', fakeAsync(() => {
      const navService: PicklistNavigationService = TestBed.inject(PicklistNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Takeoff menu item', link: '/takeoff' }]);

      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();

      clickButton(fixture, '#btnBeginTakeoff');

      const link = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/takeoff']);
    }));

    it('should navigate to the location specified by the navigation service for Takeoff ("/ticksheet") menu item.', fakeAsync(() => {
      const navService: PicklistNavigationService = TestBed.inject(PicklistNavigationService);
      navService.menuItems$ = of([<any>{ text: 'Ticksheet menu item', link: '/ticksheet' }]);

      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();

      clickButton(fixture, '#btnBeginTakeoff');
      const link = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
      const stub = link.injector.get(RouterLinkDirectiveStub);

      flush();
      expect(stub.navigatedTo).toEqual(['/ticksheet']);
    }));
  });

  describe('getUsedColors', () => {
    it('should return a list of system colors already used ', () => {
      const component = TestBed.createComponent(PicklistComponent).componentInstance;

      component.systemSetupViewModelsForEstimateCopy = <any>[
        { color: 'red' },
        { color: 'blue' },
        { color: 'green' },
        { color: 'black' },
        { color: 'orange' }
      ];

      expect(component.getUsedColors()).toEqual(<any>['red', 'blue', 'green', 'black', 'orange']);
    });
  });

  describe('getNextAvailableColor', () => {
    it('should call getNextAvailableColor() and return the next available color ', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.systemSetupViewModelsForEstimateCopy = <any>[{ color: '#6E0707' }];

      expect(component.nextAvailableColor()).toEqual('#C97800');
    });
  });

  describe('onRemoveSystemPicklist', () => {
    it('should remove system picklist', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.onSaveSystem = jasmine.createSpy('onSaveSystem');

      component.onRemoveSystemPicklist(<SystemSetupViewModel>{ id: '1' });

      expect(component.newSystemAddVisible).toBeFalsy();
      expect(component.onSaveSystem).toHaveBeenCalledWith(<SystemSetupViewModel>{ id: '1' });
    });
  });

  describe('isValid', () => {
    it('should return valid when system name is different', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{ id: '1', name: 'System 1' }];

      expect(component.isValid('System 2', '2')).toBeTruthy();
    });

    it('should return not valid when system name is same', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.systemSetupViewModelsForEstimateCopy = [<SystemSetupViewModel>{ id: '1', name: 'System 1' }];

      expect(component.isValid('System 1', '2')).toBeFalsy();
    });
  });

  describe('onMoveScheduleItems', () => {
    it('should move the schedule items to particular system', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.systemSetupViewModelsForEstimateCopy = [
        <SystemSetupViewModel>{ id: '1', pickLists: [] },
        <SystemSetupViewModel>{ id: '2', pickLists: [] }
      ];
      component.selectedScheduleItems = [<PickListSetupViewModel>{ id: '1' }, <PickListSetupViewModel>{ id: '2' }];

      component.onMoveScheduleItems(1);

      expect(component.systemSetupViewModelsForEstimateCopy[0].pickLists.length).toEqual(0);
      expect(component.systemSetupViewModelsForEstimateCopy[1].pickLists.length).toEqual(2);
      expect(component.systemSetupViewModelsForEstimateCopy[1].pickLists).toEqual([
        <PickListSetupViewModel>{ id: '1' },
        <PickListSetupViewModel>{ id: '2' }
      ]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should disable modifying system while destroy component', () => {
      const fixture = TestBed.createComponent(PicklistComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const pickListsFacade = TestBed.inject(PicklistsFacade) as PicklistsFacade;
      pickListsFacade.setIsModifyingSystem = jasmine.createSpy('setIsModifyingSystem');

      fixture.destroy();

      expect(pickListsFacade.setIsModifyingSystem).toHaveBeenCalledWith(false);
      expect(component.alive).toBeFalsy();
    });
  });
});
