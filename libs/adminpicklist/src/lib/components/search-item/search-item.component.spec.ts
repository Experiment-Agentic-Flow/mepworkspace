import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchItemComponent } from './search-item.component';
import { DevExtremeModule } from 'devextreme-angular';
import { PersistConfigService, MeasurementSystem } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store, StoreModule } from '@ngrx/store';

describe('SearchItemComponent', () => {
  let subject: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        HttpClientTestingModule,
        DevExtremeModule
      ],
      declarations: [SearchItemComponent],
      providers: [
        Store,
        { provide: PersistConfigService, useValue: {} }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    subject = fixture.componentInstance;
    subject.system = {
      id: '123',
      context: null,
      estimateId: null,
      name: null,
      color: 'blue',
      measurementSystem: MeasurementSystem.MetricScale,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      originalSeedSystemId: null,
      jobItem: false
    };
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
    subject.manufacturers = [{
      manufacturerID: 1,
      manufacturerName: null
    }]
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });
});
