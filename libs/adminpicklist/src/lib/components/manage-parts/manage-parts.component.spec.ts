import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePartsComponent } from './manage-parts.component';
import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { LogsFacade } from '@hcworkspace/logger';
import { MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { PickList, SystemOrder, Hardware, SystemViewModel } from '@hcworkspace/hcui/picklist/data-access';
import { MepFeatureConfigService } from '@hcworkspace/mepfeature';
import { AdminPicklistService } from '../../services/adminpicklist.service';

@Component({ selector: 'mep-search-item', template: '' })
class MepSearchItemDoubleComponent {
  @Input() system;
  @Input() allpicklists;
  @Input() selectedPicklist;
  @Input() manufacturers;
}
describe('ManagePartsComponent', () => {
  let fixture: ComponentFixture<ManagePartsComponent>;
  let subject: ManagePartsComponent;
  let adminPickListItemServiceStub: AdminPicklistService;

  beforeEach(async(() => {
    const logsFacade: LogsFacade = <any>{
      get allLogs$() {
        return;
      },
      loadUserLogs() { },
      saveLog(op, msg) { }
    };

    adminPickListItemServiceStub = <AdminPicklistService>{
      picklistNameUnique$: of(true),
      picklistToUpdate$: of({ id: '1' }),
      picklistToDelete$: of({})
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule, DevextremeTestDoublesModule],
      declarations: [ManagePartsComponent, MepSearchItemDoubleComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        { provide: MepFeatureConfigService, useValue: {} },
        { provide: AdminPicklistService, useFactory: () => adminPickListItemServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManagePartsComponent);
    subject = fixture.componentInstance;
    subject.allpicklists = new Array<PickList>();

    const systemOrder: SystemOrder[] = new Array<SystemOrder>();
    const systemOrderView: SystemOrder = {
      systemId: null,
      order: null
    };
    systemOrderView.systemId = '123';
    systemOrderView.order = 1;
    systemOrder.push(systemOrderView);
    subject.selectedPicklist = {
      id: '123',
      tid: '111',
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systemOrder: systemOrder,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    subject.systempicklists = new Array<PickList>();
    subject.system = {
      id: '123',
      context: null,
      estimateId: null,
      name: null,
      color: null,
      measurementSystem: MeasurementSystem.MetricScale,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      originalSeedSystemId: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    let allpicklistsSingle: PickList;
    allpicklistsSingle = {
      id: '123',
      tid: '111',
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systemOrder: systemOrder,
      createdDate: null,
      modifiedDate: null,
      jobItem: false,
      discriminator: null,
      industry: null
    };

    subject.allpicklists.push(allpicklistsSingle);
    subject.systempicklists.push(allpicklistsSingle);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should create 2', () => {
    const adminpicklist = TestBed.inject(AdminPicklistService);
    adminpicklist.picklistToUpdate$ = of(undefined);
    const myFixture = TestBed.createComponent(ManagePartsComponent);
    const mySubject = myFixture.componentInstance;
    mySubject.system = subject.system;
    mySubject.allpicklists = subject.allpicklists;

    spyOn(mySubject, 'setDataSource').and.callFake(() => { });
    myFixture.detectChanges();

    expect(mySubject).toBeTruthy();
  });

  it('should set partsDataSource when setDataSource is called', () => {
    subject.partsDataSource = undefined;
    subject.selectedPicklist = <any>{ parts: [] };

    subject.setDataSource();

    expect(subject.partsDataSource).not.toBeUndefined();
  });

  it('should emit on delete', () => {
    spyOn(subject.deleteSelectedPicklist, 'emit');
    subject.system = <SystemViewModel>{ id: '1' };
    subject.selectedPicklist = <any>{
      systemOrder: [{ id: 1 }]
    };
    subject.deletePicklist();
    fixture.detectChanges();
    expect(subject.deleteSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should emit on submit', () => {
    spyOn(subject.editSelectedPicklist, 'emit');
    subject.onFormSubmit();
    fixture.detectChanges();
    expect(subject.editSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should set search to true on add item', () => {
    subject.addItem(null);
    fixture.detectChanges();
    expect(subject.searchVisible).toBeTruthy();
  });

  it('should emit on validate picklist not taken', () => {
    spyOn(subject.picklistNameUniqueEmit, 'emit');
    subject.selectedPicklist = <any>{
      parts: [<any>{}]
    };
    subject.validateCallBackPicklistNotTaken({ value: 'foo' });
    fixture.detectChanges();
    expect(subject.picklistNameUniqueEmit.emit).toHaveBeenCalled();
  });

  it('should emit on delete item', () => {
    spyOn(subject.editSelectedPicklist, 'emit');
    subject.selectedPicklist = <any>{ parts: [] };

    subject.deleteItem(<any>{ id: 'id-1' });
    fixture.detectChanges();

    expect(subject.editSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should turn false on cancel', () => {
    subject.editPicklistForm = <any>{
      instance: {
        resetValues() { },
        validate() {
          return { isValid: true };
        }
      }
    };
    subject.cancelEditPicklistName(null);
    fixture.detectChanges();
    expect(subject.editPicklistPopupVisible).toBeFalsy();
  });

  it('should set popup true', () => {
    subject.editPicklistSelect();
    expect(subject.editPicklistPopupVisible).toBe(true);
  });

  it('should set button id', () => {
    subject.showButtons('a');
    expect(subject.showButtonsId).toEqual('a');
  });

  it('should clear button id', () => {
    subject.hideButtons();
    expect(subject.showButtonsId).toBeFalsy();
  });

  it('should emit on add new item', () => {
    const spy = spyOn(subject.addNewBDItem, 'emit');
    subject.onAddNewBDItem({ name: 'pizza' });

    expect(spy).toHaveBeenCalled();
  });

  it('should emit on onBDPartUniqueEmit', () => {
    const spy = spyOn(subject.BDPartUniqueEmit, 'emit');
    subject.onBDPartUniqueEmit({ name: 'pizza' });
    expect(spy).toHaveBeenCalled();
  });

  it('should cancel new item with search visible false', () => {
    subject.searchVisible = true;
    subject.onCancelNewItem({ name: 'pizza' });
    expect(subject.searchVisible).toBe(false);
  });

  it('should call data source on item reorder', () => {
    const parts: Hardware[] = [{ id: 'a', fittingDetail: null, fittingMetaData: null, createdDate: null }];
    subject.selectedPicklist = <any>{
      parts: [<any>{}]
    };
    const spy = spyOn(subject, 'setDataSource').and.callFake(() => { });
    subject.itemReordered({ fromIndex: 0, toIndex: 0 });
    expect(spy).toHaveBeenCalled();
  });
});
