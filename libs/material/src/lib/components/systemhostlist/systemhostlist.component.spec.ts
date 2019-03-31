import { ConfigureMaterialView, PersistConfigService} from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostlistComponent } from './systemhostlist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { SystemUpdateComponent } from '../system-update/system-update.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';


describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule
      ],
      declarations: [
        SystemhostlistComponent,
        MockComponent(SystemUpdateComponent)
      ] ,
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PersistConfigService, useValue: {}}]

    })
      .compileComponents();
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;
    component.configuredMaterials = new Array<ConfigureMaterialView>();

    let configured: ConfigureMaterialView;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: false, // used in app to indicate if this object is in update model
      context: null
    }

    component.selected = configured;
    const _configureModel = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: true,
      context: null
    };
    component.configuredMaterials.push(_configureModel);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('change methods', () => {
    it('should emit when cancel changed', () => {
      const indexVal = 0;
      const idVal = "1" ;
      let called = false;


      component.isUpdating.subscribe((id: string, index: number) => {
        id = idVal;
        index = indexVal;
        called = true;

      });
      component.configuredMaterials[indexVal].update = false;
      component.onCancelChanged(idVal, indexVal);
      expect(component.configuredMaterials[indexVal].update).toBe(false);
      expect(called).toBe(true);

    });


    it('should emit when save changed', () => {
      const indexVal = 0;
      const configureModel = {
        id: null,
        systemName: null,
        systemColor: null,
        materialJointList: null,
        createdDate: null,
        modifiedDate: null,
        estimateid: null,
        update: false,
        context: null
      };
      let called = false;

      component.saveSystemMaterial.subscribe((configure: ConfigureMaterialView, index: number) => {
        configure = configureModel;
        index = indexVal;
        called = true;

      });
      component.configuredMaterials[indexVal].update = false;
      component.onSaveChanges(configureModel, indexVal);
      expect(component.configuredMaterials[indexVal].update).toBe(false);
      expect(called).toBe(true);
    });

  it('should emit when item selected', () => {
      let called = false;

      component.isUpdating.subscribe((result: boolean) => {
        called = true;
      });

      const configureModelForParam: ConfigureMaterialView = {
        id: null,
        systemName: "test",
        systemColor: null,
        materialJointList: null,
        createdDate: null,
        modifiedDate: null,
        estimateid: null,
        update: false,
        context: null
      };

      component.configuredMaterials.forEach(x=>x.update = false)
      component.onItemSelected({itemData: { id: null,
        systemName: "test",
        systemColor: null,
        materialJointList: null,
        createdDate: null,
        modifiedDate: null,
        estimateid: null,
        update: false,
        context: null}});

      fixture.detectChanges();

      expect(component.configuredMaterials[0].update).toEqual(false);

      expect(component.selected.systemName).toEqual("test");
      expect(component.selected.update).toEqual(true);

      expect(called).toBe(true);
    });

    it('should delete a system', () => {
      const indexVal = 1;
      const idVal = "1"
      let called = false;
      component.deleteSystemMaterial.subscribe((id: string) => {
        id = idVal;
        called = true;
      });

      component.onDeleteSystem(idVal, indexVal);
      expect(component.configuredMaterials[indexVal] === null);
      expect(called).toBe(true);
    });
  });
});
