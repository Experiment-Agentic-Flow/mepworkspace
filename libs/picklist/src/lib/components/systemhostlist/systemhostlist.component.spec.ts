import { PersistConfigService, SystemSetupViewModel, ContextSetting, PickListSetupViewModel } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostlistComponent } from './systemhostlist.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { SystemUpdateComponent } from '../system-update/system-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';


describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  beforeEach(async(() => {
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
        {provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) }
      ]

    })
      .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;
    //component.configuredMaterials = new Array<ConfigureMaterialView>();

    const systemSetupViewModelVar = new Observable<SystemSetupViewModel[]>();
    const tenantPicklistsForEstimateVar = new Observable<PickListSetupViewModel[]>();
    component.systemsForEstimate = systemSetupViewModelVar;
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;



    component.estimateSystems = [{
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
      jobItem: false
    }];

    component.selected = component.estimateSystems[0];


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
      component.estimateSystems[indexVal].update = false;
      component.onCancelChanged(idVal, indexVal);
      expect(component.estimateSystems[indexVal].update).toBe(false);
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
        jobItem: false
      }
      let called = false;

      component.saveSystem.subscribe((systemVar: SystemSetupViewModel, index: number) => {
        systemVar = system;
        index = indexVal;
        called = true;

      });
      component.estimateSystems[indexVal].update = false;
      component.onSaveChanges(system, indexVal);
      expect(component.estimateSystems[indexVal].update).toBe(false);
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

      component.estimateSystems.forEach(x => x.update = false)
      expect(component.estimateSystems[0].update).toEqual(false);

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

      component.onDeleteSystem(idVal, indexVal);
      expect(component.estimateSystems[indexVal] === null);
      expect(called).toBe(true);
    });
  });
});
