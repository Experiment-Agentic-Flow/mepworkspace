import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagePicklistComponent } from './manage-picklist.component';
import { DevExtremeModule } from 'devextreme-angular';
import { PersistConfigService, MeasurementSystem } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('ManagePicklistComponent', () => {
  let subject: ManagePicklistComponent;
  let fixture: ComponentFixture<ManagePicklistComponent>;
  let storeStub: Store<any>;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        HttpClientTestingModule,
      ],
      declarations: [ManagePicklistComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: PersistConfigService, useValue: {} },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ManagePicklistComponent);
    subject = fixture.componentInstance;
    subject.system = {
      id: '123',
      context: null,
      estimateId: null,
      name: null,
      color: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      jobItem: false,
      originalSeedSystemId: null,
      measurementSystem: MeasurementSystem.UsScale
    }

    const stringOfSystems: string[] = new Array("test1", "test2", "test3", "test4");
  subject.allpicklists = [{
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
  }];
  subject.picklistsForSystem = [{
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
  }];

  fixture.detectChanges();
});


  it('should create', () => {
    expect(subject).toBeTruthy();
  });

});
