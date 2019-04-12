import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgroupfooterComponent } from './subgroupfooter.component';

describe('SubgroupfooterComponent', () => {
  let component: SubgroupfooterComponent;
  let fixture: ComponentFixture<SubgroupfooterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubgroupfooterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgroupfooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
