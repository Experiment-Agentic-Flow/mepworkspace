import { DevExtremeModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePartsComponent } from './manage-parts.component';
import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { PersistConfigService, PickListViewModel, Fitting, ItemService, MeasurementSystem } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CommonModule } from '@angular/common';
import { of } from 'rxjs';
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
  // class MockRestServiceStub {


  // }
  //const mockRestService = new MockRestServiceStub();
  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [DevExtremeModule, HttpClientTestingModule, CommonModule],
      declarations: [
        ManagePartsComponent, MepSearchItemDoubleComponent
      ],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PersistConfigService, useValue: {} },
        //{ provide: ItemService, useValue: mockRestService}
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


});
