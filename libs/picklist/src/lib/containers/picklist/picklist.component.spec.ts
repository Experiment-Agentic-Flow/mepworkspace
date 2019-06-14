import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistsFacade, SystemSetupViewModel }  from '@hcworkspace/persist';
import { PicklistComponent } from './picklist.component';
import { Input, Component, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
@Component({ selector: 'mep-systemhost', template: '' })
class MeppicklistDoubleComponent {
  @Input() beforeSavingSystem;
  @Input() tenantPicklistsForEstimate;
 
}

@Component({ selector: 'mep-systemhostlist', template: '' })
class MepSystemHostListDoubleComponent {
  @Input() systemsForEstimate;
  @Input() tenantPicklistsForEstimate;
}
describe('PicklistComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  // tslint:disable-next-line:prefer-const
  let picklistFacadeStub: PicklistsFacade;

  let component: PicklistComponent;
  let fixture: ComponentFixture<PicklistComponent>;

  picklistFacadeStub = <any> {
    allPicklists$: of([]),
    allPicklistsForTenant$: of([]),
    createSystem() {},
    deleteSystem() {},
    get creating$() { return of(true); },

  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule,
      ],
      declarations: [ PicklistComponent, MeppicklistDoubleComponent, MepSystemHostListDoubleComponent, BusyStubDirective],
      providers: [
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {} }) },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set buttons on add system', () => {
    component.addSystem();
    expect(component.newSystemAddVisible).toBe(true);
  });

  it('should set buttons on cancel system', () => {
    component.newSystemAddVisible = true;
    component.onCancelNewSystem();
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should save system on delete' , () => {

    class pkp implements SystemSetupViewModel {
      id: string;      
      context: import("../../../../../persist/src").ContextSetting;
      estimateId: string;
      name: string;
      color: string;
      createdDate: string | Date;
      modifiedDate: string | Date;
      delete: boolean;
      pickLists: import("../../../../../persist/src").PickListSetupViewModel[];
      update: boolean;
      jobItem: boolean;
      measurementSystem: import("../../../../../persist/src").MeasurementSystem;
      originalSeedSystemId: string;
    }
    spyOn(component, 'onSaveSystem').and.callFake( () => {});
    component.newSystemAddVisible = true;
    component.onDeleteNewSystemForEstimate(new pkp());
    expect(component.newSystemAddVisible).toBe(false);
  });

  it('should call save system on save new system', () => {
    class pkp implements SystemSetupViewModel {
      id: string;      
      context: import("../../../../../persist/src").ContextSetting;
      estimateId: string;
      name: string;
      color: string;
      createdDate: string | Date;
      modifiedDate: string | Date;
      delete: boolean;
      pickLists: import("../../../../../persist/src").PickListSetupViewModel[];
      update: boolean;
      jobItem: boolean;
      measurementSystem: import("../../../../../persist/src").MeasurementSystem;
      originalSeedSystemId: string;
    }
    const spy = spyOn(component, 'onSaveSystem').and.callFake( () => {});
    component.onSaveNewSystem(new pkp());
    expect(spy).toHaveBeenCalled();
  });

  it('should decison on save system', () => {
    class pkp implements SystemSetupViewModel {
      id: string;      
      context: import("../../../../../persist/src").ContextSetting;
      estimateId: string;
      name: string;
      color: string;
      createdDate: string | Date;
      modifiedDate: string | Date;
      delete: boolean;
      pickLists: import("../../../../../persist/src").PickListSetupViewModel[];
      update: boolean;
      jobItem: boolean;
      measurementSystem: import("../../../../../persist/src").MeasurementSystem;
      originalSeedSystemId: string;
    }

    const pls = TestBed.get(PicklistsFacade);
    const spy = spyOn(pls, 'createSystem').and.callFake( () => {});
    component.onSaveSystem(new pkp());
    expect(spy).toHaveBeenCalled();
  });

  it('should delete system for estimate', () => {

    class mkc implements SystemSetupViewModel {
      id: string;      context: import("../../../../../persist/src").ContextSetting;
      estimateId: string;
      name: string;
      color: string;
      createdDate: string | Date;
      modifiedDate: string | Date;
      delete: boolean;
      pickLists: import("../../../../../persist/src").PickListSetupViewModel[];
      update: boolean;
      jobItem: boolean;
      measurementSystem: import("../../../../../persist/src").MeasurementSystem;
      originalSeedSystemId: string;
    }
    const dkd = new mkc();
    dkd.id = 'pkp';
    component.systemSetupViewModelsForEstimateCopy =[dkd];

    const pls = TestBed.get(PicklistsFacade);
    const spy = spyOn(pls, 'deleteSystem').and.callFake( () => {});


    component.onDeleteSystemForEstimate('pkp');
    expect(spy).toHaveBeenCalled();

  })


});
