import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistComponent } from './picklist.component';
import { Input, Component } from '@angular/core';
import { PersistConfigService } from '@hcworkspace/persist';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '@hcworkspace/content-data';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import {
  SystemViewModel,
  ContextSetting,
  SystemOrder,
  PickList
} from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

@Component({ selector: 'mep-picklist-update', template: '' })
class MepMangePicklistUpdateDoubleComponent {
  @Input() system;
  @Input() allpicklists;
}
@Component({ selector: 'mep-picklist-part', template: '' })
class MepMangePicklistPartDoubleComponent {
  @Input() selectedPicklist;
  @Input() system;
  @Input() manufacturers;
  @Input() allpicklists;
}
@Component({ selector: 'mep-colorselector', template: '' })
class MepColorSelectortDoubleComponent {
  @Input() systemColor;
}

describe('PicklistComponent', () => {
  let component: PicklistComponent;
  let fixture: ComponentFixture<PicklistComponent>;
  let storeStub: Store<any>;
  let adminPicklistServiceStub: AdminPicklistService;
  let contentDataStateServiceStub: StateService;

  beforeEach(async(() => {
    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() { },
      pipe() { }
    };
    adminPicklistServiceStub = <AdminPicklistService>{
      systemsToUpdate$: of([]),
      systemsReordered$: of(false)
    };

    contentDataStateServiceStub = <any>{
      isUkLicense$: of(),
      isCHLicense$: of()
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule],
      declarations: [
        PicklistComponent,
        MepMangePicklistUpdateDoubleComponent,
        MepMangePicklistPartDoubleComponent,
        MepColorSelectortDoubleComponent
      ],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create the component with a picklist', () => {
    const myFixture = TestBed.createComponent(PicklistComponent);

    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.systemsToUpdate$ = of(undefined);
    
    myFixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit on picklist visible', () => {
    spyOn(component.picklistPartShown, 'emit');
    component.onPicklistUpdateVisible(null);
    fixture.detectChanges();
    expect(component.picklistPartShown.emit).toHaveBeenCalled();
  });

  it('should set visible on create system', () => {
    component.onCreateSystem();
    fixture.detectChanges();
    expect(component.isPopupVisible).toBeTruthy();
  });

  it('should emit on discard wip', () => {
    spyOn(component.discardDirtyPicklists, 'emit');

    component.selectedDiscriminator = {
      name: 'US: Mechanical',
      region: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    };
    component.onDiscarWIP();
    fixture.detectChanges();

    expect(component.discardDirtyPicklists.emit).toHaveBeenCalledWith(<any>{
      discriminator: component.selectedDiscriminator
    });
  });

  it('should emit name unique', () => {
    spyOn(component.beforeSavingPicklist, 'emit');
    component.onPicklistNameUniqueEmit({});
    fixture.detectChanges();
    expect(component.beforeSavingPicklist.emit).toHaveBeenCalled();
  });

  it('should emit part unique', () => {
    spyOn(component.beforeSavingPart, 'emit');
    component.onBDPartUniqueEmit({});
    fixture.detectChanges();
    expect(component.beforeSavingPart.emit).toHaveBeenCalled();
  });

  it('should emit delete system', () => {
    spyOn(component.deleteSystemSelected, 'emit');

    class FakeSystemDef implements SystemViewModel {
      id: string;
      context: ContextSetting;
      estimateId: string;
      name: string;
      color: string;
      measurementSystem: MeasurementSystem;
      createdDate: string | Date;
      modifiedDate: string | Date;
      delete: boolean;
      jobItem: boolean;
      originalSeedSystemId: string;
      discriminator: Discriminator;
      industry: DiscriminatorIndustry;
    }

    const fakeSystemModel = new FakeSystemDef();
    (fakeSystemModel.id = '123'),
      (fakeSystemModel.estimateId = '123'),
      (fakeSystemModel.name = '123'),
      (fakeSystemModel.color = '#ffffff'),
      (fakeSystemModel.measurementSystem = MeasurementSystem.MetricScale);
    (fakeSystemModel.createdDate = null),
      (fakeSystemModel.modifiedDate = null),
      (fakeSystemModel.delete = true),
      (fakeSystemModel.jobItem = true),
      (fakeSystemModel.originalSeedSystemId = '123'),
      (fakeSystemModel.discriminator = Discriminator.US);

    const fakeSystemModelList = new Array<SystemViewModel>();
    fakeSystemModelList.push(fakeSystemModel);
    component.systems = fakeSystemModelList;
    component.onDeleteSystemSelected(fakeSystemModel, 1);
    fixture.detectChanges();
    expect(component.deleteSystemSelected.emit).toHaveBeenCalled();
  });

  it('should emit on selected picklist', () => {
    spyOn(component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit({});
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });

  it('should emit on edit selected picklist', () => {
    spyOn(component.editSelectedPicklist, 'emit');
    component.onEditSelectedPicklist(<any>{});
    fixture.detectChanges();
    expect(component.editSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should emit on delete selected picklist', () => {
    spyOn(component.deleteSelectedPicklist, 'emit');
    component.onDeleteSelectedPicklist(<any>{});
    fixture.detectChanges();
    expect(component.deleteSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should emit on reorder parts', () => {
    spyOn(component.reorderParts, 'emit');
    component.onReorderParts(<any>{});
    fixture.detectChanges();
    expect(component.reorderParts.emit).toHaveBeenCalled();
  });

  it('should emit on reorder picklists', () => {
    spyOn(component.reorderPicklists, 'emit');
    component.onReorderPicklists({});
    fixture.detectChanges();
    expect(component.reorderPicklists.emit).toHaveBeenCalled();
  });

  it('should emit on edit single system', () => {
    spyOn(component.editSingleSystem, 'emit');
    component.onEditSingleSystem(<any>{});
    fixture.detectChanges();
    expect(component.editSingleSystem.emit).toHaveBeenCalled();
  });

  it('should emit saveSystems on item reordered', () => {
    spyOn(component.saveSystems, 'emit');
    component.itemReordered({ fromIndex: 0, toIndex: 1 });
    fixture.detectChanges();
    expect(component.saveSystems.emit).toHaveBeenCalled();
  });

  it('should emit on publish nud', () => {
    const systemOrder: SystemOrder[] = new Array<SystemOrder>();

    class FakeSystemOrderDef implements SystemOrder {
      systemId?: string;
      order?: number;
    }
    const systemOrderModel = new FakeSystemOrderDef();

    systemOrderModel.systemId = '123';
    systemOrderModel.order = 1;
    systemOrder.push(systemOrderModel);
    const foo = {
      id: 'id',
      context: ContextSetting.Seed,
      name: '',
      used: false,
      imageBase64: '',
      estimateId: '',
      tid: '',
      parts: null,
      systemOrder: systemOrder,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    };
    component.allpicklists = new Array<PickList>();
    component.allpicklists.push(foo);
    component.selectedDiscriminator = {
      name: 'US: Mechanical',
      region: Discriminator.US,
      industry: DiscriminatorIndustry.Mechanical
    };

    spyOn(component.publishPicklists, 'emit');
    component.onPublishNUD();

    fixture.detectChanges();
    expect(component.publishPicklists.emit).toHaveBeenCalledWith(<any>{
      discriminator: component.selectedDiscriminator
    });
  });

  it('should call datasource load event when filtering the datasource', () => {
    const loadSpy = spyOn(component.systemsDataSource, 'load');
    component.publishNUD.instance = <any>{ option() {} };
    component.revertNUD.instance = <any>{ option() {} };

    component.filterDataSource({
      value: {
        name: 'US: Mechanical',
        region: Discriminator.US,
        industry: DiscriminatorIndustry.Mechanical
      }
    });

    expect(loadSpy).toHaveBeenCalled();
  });

  it('should emit on form submit', () => {
    component.newSystemForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    spyOn(component.saveSystems, 'emit');
    component.systems = undefined;
    component.onFormSubmit(null);
    fixture.detectChanges();
    expect(component.saveSystems.emit).toHaveBeenCalled();
  });

  it('should emit on form submit', () => {
    const test = {
      itemData: 'data',
      itemElement: {
        style: {
          border: '',
          borderColor: '',
          marginBottom: ''
        },
        parentElement: {
          style: {
            marginBottom: '',
            marginTop: ''
          }
        }
      }
    };

    const result = component.onItemRendered(test);
    fixture.detectChanges();
    expect(result).toEqual('data');
  });

  it('cancel sets visible false', () => {
    component.isPopupVisible = true;
    component.newSystemForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    component.onCancel({});
    fixture.detectChanges();
    expect(component.isPopupVisible).toBe(false);
  });

  it('back button click sets update visible true', () => {
    component.onBackButtonClicked({});
    fixture.detectChanges();
    expect(component.picklistUpdateVisible).toBe(true);
  });

  it('should set color', () => {
    component.currentColor = null;
    component.onColorChange({ name: 'red' });
    expect(component.currentColor).toBeTruthy();
  });

  it('publish should show error', () => {
    const toast = TestBed.inject(ToastService);
    const spy = spyOn(toast, 'error').and.callFake(() => { });
    component.allpicklists = [];

    component.onPublishNUD();

    expect(spy).toHaveBeenCalled();
  });

  it('publish should show error 2', () => {
    const toast = TestBed.inject(ToastService);
    const spy = spyOn(toast, 'error').and.callFake(() => { });
    component.selectedDiscriminator = <any>{ region: Discriminator.UK, industry: DiscriminatorIndustry.Electrical };
    component.allpicklists = [<any>{ systemOrder: [], context: ContextSetting.Seed, discriminator: Discriminator.UK, industry: DiscriminatorIndustry.Electrical }];

    component.onPublishNUD();

    expect(spy).toHaveBeenCalled();
  });

  it('it should emit on add bd item', () => {
    const spy = spyOn(component.addNewBDItem, 'emit');
    component.onAddNewBDItem({});
    expect(spy).toHaveBeenCalled();
  });

  it('should emit on save system', () => {
    const spy = spyOn(component.saveSystemWithPicklist, 'emit');
    component.onSaveSystemWithPicklist({});
    expect(spy).toHaveBeenCalled();
  });

  it('should set the discriminator to US based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isUkLicense$ = of(false);
    stateService.isCHLicense$ = of(false);

    component.newSystemForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onFormSubmit(null);

    expect(component.systems[0].discriminator).toBe(Discriminator.US);
  });

  it('should set the discriminator to UK based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isUkLicense$ = of(true);
    stateService.isCHLicense$ = of(false);

    component.newSystemForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onFormSubmit(null);

    expect(component.systems[0].discriminator).toBe(Discriminator.UK);
  });

  it('should set the discriminator to CH based on the feature flag for a new system created', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isUkLicense$ = of(false);
    stateService.isCHLicense$ = of(true);

    component.newSystemForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };

    component.onFormSubmit(null);

    expect(component.systems[0].discriminator).toBe(Discriminator.CH);
  });
});
