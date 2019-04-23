import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePartsComponent } from './manage-parts.component';
import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { PersistConfigService, PickListViewModel, Fitting, ItemService, MeasurementSystem } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { DevExtremeModule } from 'devextreme-angular';
@Component({ selector: 'mep-search-item', template: '' })
class MepSearchItemDoubleComponent {
  @Input() system;
  @Input() allpicklists;
  @Input() selectedPicklist
  @Input() manufacturers;

}
describe('ManagePartsComponent', () => {
  let fixture: ComponentFixture<ManagePartsComponent>;
  let subject: ManagePartsComponent;
  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule, DevExtremeModule],
      declarations: [
        ManagePartsComponent, MepSearchItemDoubleComponent, 
          
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PersistConfigService, useValue: {} },
      ]
    }).compileComponents();
  }));


  beforeEach(() => {
    fixture = TestBed.createComponent(ManagePartsComponent);
    subject = fixture.componentInstance;
    subject.allpicklists = new Array<PickListViewModel>();
    const stringOfSystems: string[] = new Array("test1", "test2", "test3", "test4");
    subject.selectedPicklist = {
      id: '123',
      tid: '111',
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systems: stringOfSystems,
      createdDate: null,
      modifiedDate: null,
      jobItem: false
    };

    subject.systempicklists = new Array<PickListViewModel>();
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
      jobItem: false
    };


    let allpicklistsSingle: PickListViewModel;
    allpicklistsSingle = {
      id: '123',
      tid: '111',
      context: null,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systems: stringOfSystems,
      createdDate: null,
      modifiedDate: null,
      jobItem: false
    };

    subject.allpicklists.push(allpicklistsSingle);
    subject.systempicklists.push(allpicklistsSingle);
    fixture.detectChanges();
  });


  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit on delete', () => {
    spyOn( subject.deleteSelectedPicklist, 'emit');
    subject.deletePicklist();
    fixture.detectChanges();
    expect(subject.deleteSelectedPicklist.emit).toHaveBeenCalled();
  });

  it('should emit on submit', () => {
    spyOn( subject.editSelectedPicklist, 'emit');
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
    spyOn( subject.picklistNameUniqueEmit, 'emit');
    subject.validateCallBackPicklistNotTaken( { value: 'foo'});
    fixture.detectChanges();
    expect(subject.picklistNameUniqueEmit.emit).toHaveBeenCalled();
  });

  it('should turn false on cancel', () => {
    subject.editPicklistForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    subject.cancelEditPicklistName(null);
    fixture.detectChanges();
    expect(subject.editPicklistPopupVisible).toBeFalsy();
  })

});
