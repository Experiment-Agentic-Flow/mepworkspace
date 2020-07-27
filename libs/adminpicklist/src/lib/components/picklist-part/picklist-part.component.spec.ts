import { ColorselectorComponent } from '@hcworkspace/share';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistPartComponent as PicklistPartComponent } from './picklist-part.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { ManagePicklistComponent } from '../manage-picklist/manage-picklist.component';
import { ManagePartsComponent } from '../manage-parts/manage-parts.component';
import { Directive, Input } from '@angular/core';
import { PersistConfigService } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { PickListViewModel, ContextSetting } from '@hcworkspace/data-models/estimate-models';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

describe('PicklistPartsComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  let component: PicklistPartComponent;
  let fixture: ComponentFixture<PicklistPartComponent>;
  let storeStub: Store<any>;
  let picklistServiceStub: PicklistService;
  beforeEach(async(() => {

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    picklistServiceStub = <any> {
      saveSeedSystems(e) {},
      publishPicklists(e) {},
      saveSeedPicklists(e) {},
      discardDirtyPicklists(e) {},
      getFittingDetail(e) {},
      setPartIsUnique(e) {},
      setPicklistNameIsUnique(e) {},
      updatePicklist(e) {},
      updateAllPicklists(e) {},
      deletePicklist(e) {},
      updateSystems(e) {},
      setPartsIsReordered(e) {},
      setPicklistsIsReordered(e) {},
    };
    TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        RouterTestingModule
      ],
      declarations: [ PicklistPartComponent, MockComponent(ManagePicklistComponent), MockComponent(ManagePartsComponent),
        MockComponent(ColorselectorComponent), BusyStubDirective ],
        providers: [
          { provide: Store, useFactory: () => storeStub },
          { provide: PersistConfigService, useValue: {}},
          { provide: PicklistService, useFactory: () => picklistServiceStub}
        ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show managed parts on picklist emit', () => {
    spyOn( component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit(null);
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });

  it('should emit on back button clicked', () => {
    spyOn( component.backButtonClicked, 'emit');
    component.onBackButtonClicked(null);
    fixture.detectChanges();
    expect(component.backButtonClicked.emit).toHaveBeenCalled();
  });

  it('valid system name shoud return is valid', () => {
    const result = component.isSystemNameValid('foo', 'a');
    expect(result).toBe(true);
  });

  it('should emit on save system with list', () => {
    const spy = spyOn(component.saveSystemWithPicklist, 'emit');
    component.onSaveSystemWithPicklist({})

    expect(spy).toHaveBeenCalled();
  });

  it('it should add new db item', () => {
    const spy = spyOn(component.addNewBDItem, 'emit');
    component.onAddNewBDItem({});
    expect(spy).toHaveBeenCalled();
  });

  it('it should emit on edit list', () => {
    const b: PickListViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [ { systemId: 'abc', order: 1}  ],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };


    const spy = spyOn(component.editSelectedPicklist, 'emit');
    component.onEditSelectedPicklist(b);
    expect(spy).toHaveBeenCalled();

  });

  it('it should emit on delete list', () => {
    const b: PickListViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [ { systemId: 'abc', order: 1}  ],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const spy = spyOn(component.deleteSelectedPicklist, 'emit');
    component.onDeleteSelectedPicklist(b);
    expect(spy).toHaveBeenCalled();

  });

  it('should emit on list name unique', () => {

    const b: PickListViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [ { systemId: 'abc', order: 1}  ],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const spy = spyOn(component.picklistNameUniqueEmit, 'emit');
    component.onPicklistNameUniqueEmit(b);
    expect(spy).toHaveBeenCalled();

  });

  it('should emit on part unique', () => {
    const spy = spyOn(component.BDPartUniqueEmit, 'emit');
    component.onBDPartUniqueEmit( {});
    expect(spy).toHaveBeenCalled();
  });

  it('should emit on reorder part', () => {

    const b: PickListViewModel = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [ { systemId: 'abc', order: 1}  ],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const spy = spyOn(component.reorderParts, 'emit');
    component.onReorderParts(b);
    expect(spy).toHaveBeenCalled();

  })

});

