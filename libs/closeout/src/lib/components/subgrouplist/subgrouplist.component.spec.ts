import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';

describe('SubparentlistComponent', () => {
  let component: SubgrouplistComponent;
  let fixture: ComponentFixture<SubgrouplistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubgrouplistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgrouplistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
