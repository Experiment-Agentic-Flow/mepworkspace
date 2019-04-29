import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypeRowComponent } from './costtype-row.component';

xdescribe('CosttypeRowComponent', () => {
  let component: CosttypeRowComponent;
  let fixture: ComponentFixture<CosttypeRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CosttypeRowComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CosttypeRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
