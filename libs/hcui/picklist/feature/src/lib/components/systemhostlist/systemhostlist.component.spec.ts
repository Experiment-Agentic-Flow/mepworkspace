import { PersistConfigService } from '@hcworkspace/persist';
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
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import {
  ContextSetting,
  PicklistService,
  SystemSetupViewModel,
  PickListSetupViewModel
} from '@hcworkspace/hcui/picklist/data-access';

describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  const piclistServiceStub = <any>{
    getEstimateSystemSetupForEstimate: () => of([])
  };

  beforeEach(async(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() {},
      saveLog() {}
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [SystemhostlistComponent, MockComponent(SystemUpdateComponent)],
      providers: [
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PicklistService, useFactory: () => piclistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    // systemViewModel to revert back to when cancelling
    const cancelSystemViewModel = {
      id: '123',
      context: ContextSetting.Estimate,
      name: 'test',
      color: null,
      pickLists: null,
      update: false
    };

    spyOn(piclistServiceStub, 'getEstimateSystemSetupForEstimate').and.returnValue(of([cancelSystemViewModel]));

    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;

    const systemSetupViewModelVar = new Array<SystemSetupViewModel>();
    const tenantPicklistsForEstimateVar = new Array<PickListSetupViewModel>();
    component.systemsForEstimate = systemSetupViewModelVar;
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;

    component.systemsForEstimate = [
      {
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
      }
    ];

    component.selected = component.systemsForEstimate[0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('change methods', () => {
    it('should emit when cancel changed', () => {
      const indexVal = 0;
      let called = false;

      const synchronizeTrackPicklists = (sync: boolean) => {};

      component.isUpdating.subscribe(() => {
        called = true;
      });
      component.systemsForEstimate[indexVal].update = false;
      component.onCancelChanged(synchronizeTrackPicklists, indexVal);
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
      };
      let called = false;

      component.saveSystem.subscribe((systemVar: SystemSetupViewModel) => {
        called = true;
      });
      component.systemsForEstimate[indexVal].update = false;
      component.onSaveChanges(system, indexVal);
      expect(component.systemsForEstimate[indexVal].update).toBe(false);
      expect(called).toBe(true);
    });

    describe('onItemSelected', () => {
      it('should emit when item selected', () => {
        let called = false;

        component.isUpdating.subscribe(() => {
          called = true;
        });

        component.onItemSelected({
          itemData: {
            id: '123',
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
            jobItem: false
          }
        });

        fixture.detectChanges();

        component.systemsForEstimate.forEach(x => (x.update = false));
        expect(component.systemsForEstimate[0].update).toEqual(false);

        expect(component.selected.name).toEqual('test');
        expect(component.selected.update).toEqual(true);

        expect(called).toBe(true);
      });

      it('should not select the item when existing item is updating', () => {
        const itemData = <SystemSetupViewModel>{
          id: '1',
          update: false
        };

        component.selectedScheduleItems = [];
        component.selected = undefined;
        component.systemsForEstimate = [
          <SystemSetupViewModel>{ id: '1', update: false },
          <SystemSetupViewModel>{ id: '2', update: true }
        ];
        component.isUpdating.emit = jasmine.createSpy('emit');

        component.onItemSelected({ itemData: itemData });

        expect(component.systemsForEstimate[0].update).toBeFalsy();
        expect(component.systemsForEstimate[1].update).toBeTruthy();
        expect(component.selected).toBeUndefined();
        expect(component.isUpdating.emit).not.toHaveBeenCalled();
        expect(component.anySystemUpdating).toBeFalsy();
      });

      it('should not select the item when item is job item', () => {
        const itemData = <SystemSetupViewModel>{
          id: '1',
          update: false,
          jobItem: true
        };

        component.selectedScheduleItems = [];
        component.selected = undefined;
        component.systemsForEstimate = [
          <SystemSetupViewModel>{ id: '1', update: false },
          <SystemSetupViewModel>{ id: '2', update: false }
        ];
        component.isUpdating.emit = jasmine.createSpy('emit');

        component.onItemSelected({ itemData: itemData });

        expect(component.systemsForEstimate[0].update).toBeFalsy();
        expect(component.selected).toBeUndefined();
        expect(component.isUpdating.emit).not.toHaveBeenCalled();
        expect(component.anySystemUpdating).toBeFalsy();
      });
    });

    it('should delete a system', () => {
      const indexVal = 1;
      const idVal = '1';
      let called = false;
      component.deleteSystemForEstimate.subscribe(() => {
        called = true;
      });

      component.onDeleteSystem(idVal);
      expect(component.systemsForEstimate[indexVal] === null);
      expect(called).toBe(true);
    });

    it('should return data on render', () => {
      const obj = {
        itemData: 'abc',
        itemElement: {
          style: {},
          parentElement: {
            style: {}
          }
        }
      };
      const res = component.onItemRendered(obj);
      expect(res).toBe('abc');
    });

    describe('isSystemNameValid', () => {
      it('should check system name not valid when system name already in use', () => {
        const res = component.isSystemNameValid('test', 'pkp');
        expect(res).toBeFalsy();
      });

      it('should check system name valid', () => {
        const res = component.isValid('test1', 'pkp');
        expect(res).toBeTruthy();
      });
    });

    it('should emit model when onMoveScheduleItems called', () => {
      spyOn(component.moveScheduleItems, 'emit');
      component.onMoveScheduleItems(0);

      expect(component.moveScheduleItems.emit).toHaveBeenCalledWith(0);
    });
  });
});
