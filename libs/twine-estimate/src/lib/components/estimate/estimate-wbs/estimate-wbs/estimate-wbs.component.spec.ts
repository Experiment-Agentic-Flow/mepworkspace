import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsComponent } from './estimate-wbs.component';
import {
  MoreMenuComponent,
  PrimaryButtonComponent,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  TwineCommonModule
} from '@hcworkspace/twine-libraries';
import { of } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import {
  SystemwbsesFacade,
  TwinePersistConfigService,
  WbsTypeDto,
  WbsTypeClients,
  EstimateService,
  EstimateItemService
} from '@hcworkspace/twine-persist';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EventEmitter } from '@angular/core';
import { Estimate } from '../../spreadsheet/data/Estimate';

describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      clearSelectedWbsTypes() {},
      get deletedWbsType$() {
        return of();
      },
      clearDeletedWbsType() {},
      deleteWbsType() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init()
      ],
      declarations: [EstimateWbsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: EstimateService },
        { provide: EstimateItemService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit - AllSystemWbses, delete wbstype', () => {
    component.estimate = new Estimate('3', 'test');
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    let wbses = [];
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.system;
    wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.estimate;
    wbs.clientId = '3';
    wbses.push(wbs);

    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
    component.ngOnInit();
    expect(component.allEstimateWbsTypes.length).toBe(1);
  });

  it('should check else part of ngOnInit - AllSystemWbses', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(undefined));
    component.ngOnInit();
    expect(component.allEstimateWbsTypes.length).toBe(0);
  });

  it('should open create panel', () => {
    component.createPanelView = undefined;
    component.onOpenSidePanel();
    expect(component.createPanelView).toBeUndefined();

    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy1 = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    component.createPanelView = new EventEmitter();
    const spy = spyOn(component.createPanelView, 'emit');
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  });

  it('should show the snackbar', () => {
    component.showSnackbar('snackbar', SnackbarEntryActionType.None);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    component.showSnackbar('snackbar', SnackbarEntryActionType.None, SnackbarEntryMessageType.Success);
    expect(component.showSnackbar).toBeTruthy();

    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of(undefined));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('should get deleted wbs id and display snackbar', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of('123'));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).toHaveBeenCalled();
  });

  it('else part of more clicked', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');
    component.moreClicked('undefined', undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  // FIX this:
  // ERROR: 'Unhandled Promise rejection:', 'Cannot match any routes. URL Segment: 'wbs/123'', '; Zone:', 'ProxyZone', '; Task:', 'Promise.then', '; Value:', Error: Cannot match any routes. URL Segment: 'wbs/123'
  // Error: Cannot match any routes. URL Segment: 'wbs/123'
  // To see it, run ng t twine-estimate --code-coverage=true in VSCode
  xit('delete on more clicked', () => {
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');
    component.moreClicked('delete', wbs);
    expect(spy).toHaveBeenCalled();
  });

  // Ditto
  xit('should navigate to wbs page', () => {
    let systemWbsesFacade = TestBed.get(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    component.navigateToWBSPage('123');
    expect(spy).toHaveBeenCalled();
  });
});
