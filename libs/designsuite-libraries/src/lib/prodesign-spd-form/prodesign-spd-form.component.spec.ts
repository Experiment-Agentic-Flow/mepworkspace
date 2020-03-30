import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProdesignSpdFormComponent } from './prodesign-spd-form.component';

xdescribe('ProdesignSpdFormComponent', () => {
  let component: ProdesignSpdFormComponent;
  let fixture: ComponentFixture<ProdesignSpdFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProdesignSpdFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProdesignSpdFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
