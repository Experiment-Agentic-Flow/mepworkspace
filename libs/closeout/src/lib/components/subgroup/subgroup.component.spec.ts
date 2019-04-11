import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgroupComponent } from './subgroup.component';
import { DevExtremeModule } from 'devextreme-angular';
import { SubContractorGroup } from '@hcworkspace/persist';

describe('SubgroupComponent', () => {
  let component: SubgroupComponent;
  let fixture: ComponentFixture<SubgroupComponent>;
  let foo: SubContractorGroup;

  foo = { id: '',
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 9,
    calculated: true,
    subContractors: null,
    total: 0,
    deleted: false
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[DevExtremeModule],
      declarations: [ SubgroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgroupComponent);
    component = fixture.componentInstance;
    component.subCategory = foo;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
