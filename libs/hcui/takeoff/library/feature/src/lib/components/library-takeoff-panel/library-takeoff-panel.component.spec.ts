import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent, TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffDetailComponent } from '../library-takeoff-detail/library-takeoff-detail.component';
import { LibraryTakeoffPanelComponent } from './library-takeoff-panel.component';

describe('LibraryTakeoffPanelComponent', () => {
  beforeEach(waitForAsync(() => {
    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { isTakeoffLoaded$: of(false) });
    const stateService = MockService(HcuiTakeoffLibraryFeatureStateService, {
      currency$: of("CHF")
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        LibraryTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(LibraryTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective)
      ],
      providers: [
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateService },
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set the current estimates currency as a string', () => {
    const stateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
    stateService.currency$ = of("GBP");
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;

    let result;
    fixture.detectChanges();

    component.ngOnInit();    
    component.currency$.subscribe((currency) => result = currency);
    
    expect(result).toEqual('GBP');
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should busy the panel until details have been loaded', () => {
    const loadedSubject = new BehaviorSubject<boolean>(false);
    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.isTakeoffLoaded$ = loadedSubject.asObservable();
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.showBusy).toBeTruthy();

    loadedSubject.next(true);
    fixture.detectChanges();

    panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.showBusy).toBeFalsy();
  });
});
