import { ColorselectorComponent } from '@hcworkspace/share';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PicklistPartComponent } from './picklist-part.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { ManagePicklistComponent } from '../manage-picklist/manage-picklist.component';
import { ManagePartsComponent } from '../manage-parts/manage-parts.component';
import { Directive, Input } from '@angular/core';
import { PersistConfigService } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { PickList, ContextSetting, SystemViewModel } from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

describe('PicklistPartsComponent', () => {
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  let component: PicklistPartComponent;
  let fixture: ComponentFixture<PicklistPartComponent>;
  let storeStub: Store<any>;
  let adminPicklistServiceStub: AdminPicklistService;
  beforeEach(async(() => {
    storeStub = <any>{
      select() {
        return of();
      },
      dispatch() { },
      pipe() { }
    };
    adminPicklistServiceStub = <AdminPicklistService>{
      partsReordered$: of(false),
      partCurdInProgress$: of(false),
      picklistsReordered$: of(false),
      picklistDeleted$: of(false)
    };
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule],
      declarations: [
        PicklistPartComponent,
        MockComponent(ManagePicklistComponent),
        MockComponent(ManagePartsComponent),
        MockComponent(ColorselectorComponent),
        BusyStubDirective
      ],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPicklistServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit reorderPicklists from onReorderPicklists', () => {
    spyOn(component.reorderPicklists, 'emit');

    component.onReorderPicklists(null);
    fixture.detectChanges();

    expect(component.reorderPicklists.emit).toHaveBeenCalled();
  });

  it('should emit editSingleSystem from onEditSingleSystem', () => {
    spyOn(component.editSingleSystem, 'emit');

    component.onEditSingleSystem(null);
    fixture.detectChanges();

    expect(component.editSingleSystem.emit).toHaveBeenCalled();
  });

  it('should call isSystemNameValid from isValid', () => {
    spyOn(component, 'isSystemNameValid');

    component.isValid('', '');

    expect(component.isSystemNameValid).toHaveBeenCalled();
  });

  it('should show managed parts on picklist emit', () => {
    spyOn(component.selectedPicklistEmit, 'emit');
    component.onSelectedPicklistEmit(null);
    fixture.detectChanges();
    expect(component.selectedPicklistEmit.emit).toHaveBeenCalled();
  });

  it('should emit on back button clicked', () => {
    spyOn(component.backButtonClicked, 'emit');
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

    component.onSaveSystemWithPicklist({});

    expect(spy).toHaveBeenCalled();
  });

  it('it should add new db item', () => {
    const spy = spyOn(component.addNewBDItem, 'emit');
    component.onAddNewBDItem({});
    expect(spy).toHaveBeenCalled();
  });

  it('it should emit on edit list', () => {
    const b: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 1 }],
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
    const b: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 1 }],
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
    const b: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 1 }],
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
    component.onBDPartUniqueEmit({});
    expect(spy).toHaveBeenCalled();
  });

  it('should emit on reorder part', () => {
    const b: PickList = {
      id: 'abc',
      context: ContextSetting.Seed,
      estimateId: '123',
      name: 'bob',
      used: false,
      imageBase64: '',
      tid: null,
      parts: [],
      systemOrder: [{ systemId: 'abc', order: 1 }],
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    const spy = spyOn(component.reorderParts, 'emit');
    component.onReorderParts(b);
    expect(spy).toHaveBeenCalled();
  });

  it('should confirm system name with no existing data', () => {
    const res = component.isSystemNameValid('bob', 'slob');
    expect(res).toBeTruthy();
  });

  it('should verify system name is duplicated but not the same system', () => {
    const foo: SystemViewModel = <any>{ id: 'abc', name: 'bob' };
    component.systems = [foo];

    const res = component.isSystemNameValid('bob', 'slob');
    expect(res).toBeFalsy();
  });

  it('should verify system already exists ', () => {
    const foo: SystemViewModel = <any>{ id: 'abc', name: 'bob' };
    component.systems = [foo];

    const res = component.isSystemNameValid('bob', 'abc');
    expect(res).toBeTruthy();
  });

  it('should verify system name with existing data', () => {
    const foo: SystemViewModel = <any>{ id: 'bob1', name: 'slob1' };
    component.systems = [foo];

    const res = component.isSystemNameValid('slob2', 'bob2');

    expect(res).toBeTruthy();
  });
});
