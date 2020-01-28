import { PersistConfigService, SystemSetupViewModel, ContextSetting, PickListSetupViewModel } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostlistComponent } from './systemhostlist.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { SystemUpdateComponent } from '../system-update/system-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { LogsFacade } from '@hcworkspace/logger';
import { MepFeatureConfigService } from 'libs/mepfeature/src/lib/config/MepFeatureConfigService';
import { Discriminator } from '@hcworkspace/adminpicklist';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';


describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  beforeEach(async(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule,
        HttpClientTestingModule
      ],
      declarations: [
        SystemhostlistComponent,
        MockComponent(SystemUpdateComponent)
      ],
      providers: [
        {provide: PersistConfigService, useValue: {}},
        { provide: MepFeatureConfigService, useValue: {}},
        { provide: LogsFacade, useFactory: () => logsFacade},
        {provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) }
      ]

    })
      .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;


    const systemSetupViewModelVar = new Array<SystemSetupViewModel>();
    const tenantPicklistsForEstimateVar = new Array<PickListSetupViewModel>();
    component.systemsForEstimate = systemSetupViewModelVar;
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;



    component.systemsForEstimate = [{
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: 'test',
      color: null,
      measurementSystem: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false,
      originalSeedSystemId: null,
      discriminator: null
    }];

    component.selected = component.systemsForEstimate[0];


    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('change methods', () => {
    it('should emit when cancel changed', () => {
      const indexVal = 0;
      const idVal = "1";
      let called = false;


      component.isUpdating.subscribe((id: string, index: number) => {
        id = idVal;
        index = indexVal;
        called = true;

      });
      component.systemsForEstimate[indexVal].update = false;
      component.onCancelChanged(null, indexVal);
      expect(component.systemsForEstimate[indexVal].update).toBe(false);
      expect(called).toBe(true);

    });


    it('should emit when save changed', () => {
      const indexVal = 0;
      const system: SystemSetupViewModel = {
        id: '123',
        context: ContextSetting.Estimate,
        estimateId: null,
        name: null,
        color: null,
        measurementSystem: null,
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: null,
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        originalSeedSystemId: null,
        discriminator: null
      }
      let called = false;

      component.saveSystem.subscribe((systemVar: SystemSetupViewModel, index: number) => {
        systemVar = system;
        index = indexVal;
        called = true;

      });
      component.systemsForEstimate[indexVal].update = false;
      component.onSaveChanges(system, indexVal);
      expect(component.systemsForEstimate[indexVal].update).toBe(false);
      expect(called).toBe(true);
    });

    it('should emit when item selected', () => {

     let called = false;

      component.isUpdating.subscribe((result: boolean) => {
        called = true;
      });

      component.onItemSelected({itemData: {   id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: 'test',
      color: null,
      uom: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: true, // used in app to indicate if this object is in update mode
      jobItem: false}});

      fixture.detectChanges();

      component.systemsForEstimate.forEach(x => x.update = false)
      expect(component.systemsForEstimate[0].update).toEqual(false);

      expect(component.selected.name).toEqual("test");
      expect(component.selected.update).toEqual(true);

      expect(called).toBe(true);
    });

    it('should delete a system', () => {
      const indexVal = 1;
      const idVal = "1"
      let called = false;
      component.deleteSystemForEstimate.subscribe((id: string) => {
        id = idVal;
        called = true;
      });

      component.onDeleteSystem(idVal);
      expect(component.systemsForEstimate[indexVal] === null);
      expect(called).toBe(true);
    });

    it('should return data on render', () => {
      const obj = {'itemData': 'abc',
                    'itemElement': {
                      'style': {
                      },
                      'parentElement': {
                        'style': {}
                      }
                    }
                    };
      const res = component.onItemRendered(obj);
      expect(res).toBe('abc');
    });

    it('should detect name used', () => {
      const res = component.isSystemNameValid('test', 'pkp');
      expect(res).toBe(false);
    });

    it('should emit model when onMoveScheduleItems called', () => {
      var testModel: SystemSetupViewModel = {
        id: "id",
        context: ContextSetting.Estimate,
        estimateId: "est id",
        name: "string",
        color: "string",
        createdDate: null,
        modifiedDate: null,
        delete: false,
        pickLists: [],
        update: false, // used in app to indicate if this object is in update mode
        jobItem: false,
        measurementSystem: null,
        originalSeedSystemId: "string",
        discriminator: Discriminator.US,
      };

      spyOn(component.moveScheduleItems, 'emit');
      component.onMoveScheduleItems(testModel);

      expect(component.moveScheduleItems.emit).toHaveBeenCalledWith(testModel);
    });

  });
});
