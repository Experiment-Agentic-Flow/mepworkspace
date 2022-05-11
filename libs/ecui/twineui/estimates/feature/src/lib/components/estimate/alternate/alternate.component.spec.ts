import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { SystemwbsesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

import { AlternateComponent } from './alternate.component';
import { Estimate } from '@hcworkspace/ecui/estimates/feature';
import { WbsDto, WbsTypeClients, WbsTypeDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';

describe(AlternateComponent.name, () => {
    let component: AlternateComponent;
    let fixture: ComponentFixture<AlternateComponent>;
  
    beforeEach(waitForAsync(() => {
      const systemWbsesFacadeStub = <any>{
        get allSystemWbses$() {
          return of([]);
        },
        get getSelectedWbsTypes$() {
          return of([]);
        },
        loadAllSystemWbses() {},
        selectWbsTypes() {},
        clearSelectedWbsTypes() {}
      };

      TestBed.configureTestingModule({
        imports: [
          FormsModule,
          MatIconModule,
          RouterTestingModule,
          HttpClientTestingModule,
          StoreModule.forRoot({}),
          TranslocoTestingModule,
          UiCommonModule
        ],
        declarations: [AlternateComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Store },
          { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        ]
      }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlternateComponent);
    component = fixture.componentInstance;
    component.estimate = new Estimate('1', 'test');
    fixture.detectChanges();
  });

  it('should load WBSes and alternate', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const wbsTypes = [];
    let wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.name = 'Est Wbs'
    wbsType.wbsTypeClient = WbsTypeClients.estimate;
    wbsType.clientId = component.estimate.id;
    wbsTypes.push(wbsType);

    wbsType = new WbsTypeDto();
    wbsType.id = '2';
    wbsType.name = 'UniFormat'
    wbsType.isOnline = true;
    wbsType.wbsTypeClient = WbsTypeClients.system;
    wbsType.rootWorkBreakDownTypeId = '3';
    wbsTypes.push(wbsType);
    
    component.estimate.info.alternateWbsTypeIds = [wbsType.id];

    const root = new WbsTypeDto();
    root.code = root.name = 'UniFormat';

    const lvl1 = new WbsTypeDto();
    let wbs1 = new WbsDto();
    wbs1.id = '1';
    wbs1.code = 'A';
    wbs1.name = 'Substructure';
    lvl1.wbses = [wbs1];

    const lvl2 = new WbsTypeDto();
    let wbs2 = new WbsDto();
    wbs2.id = '2';
    wbs2.code = 'A10';
    wbs2.name = 'Foundation';
    wbs2.parentWorkBreakDownId = wbs1.id;
    lvl2.wbses = [wbs2];

    const lvl3 = new WbsTypeDto();
    wbs1 = new WbsDto();
    wbs1.id = '3';
    wbs1.code = 'A1010';
    wbs1.name = 'Standard Foundations';
    wbs1.parentWorkBreakDownId = wbs2.id;
    lvl3.wbses = [wbs1];

    spyOnProperty(systemWbsesFacade, 'getSelectedWbsTypes$', 'get').and.returnValue(of([root, lvl1, lvl2, lvl3]));

    const spy = spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbsTypes));
    component.ngOnInit();
    expect(component.wbsTypes.length).toBe(3);  // 2 + blank
    expect(component.alternateIds.length).toBe(1);
    expect(component.selectedWbsTypeId).toBe(wbsType.id);
    // else paths
    spy.and.returnValue(of(['0']));
    component.ngOnInit();
    spy.and.returnValue(of(undefined));
    component.ngOnInit();
  });

  it('should select alternate', () => {
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.name = 'UniFormat'
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.system;
    component.wbsTypes.push(wbs);

    component.wbsTypeChanged(wbs.id);
    component.wbsTypeChanged(wbs.id);
    expect(component.selectedWbsTypeId).toBe(wbs.id);      

    component.wbsTypeChanged('');
    expect(component.selectedWbsTypeId).toBe('');
  });

  it('should create new', () => {
    component.addMenuItems[0].action();
    const spy = spyOn(component.createPanelView, 'emit');
    component.addMenuItems[1].action();
    expect(spy).toHaveBeenCalled();
  })
});    