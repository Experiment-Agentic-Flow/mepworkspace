import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactSelectDemoComponent } from './contact-select-demo.component';

xdescribe('ContactSelectDemoComponent', () => {
  let component: ContactSelectDemoComponent;
  let fixture: ComponentFixture<ContactSelectDemoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ContactSelectDemoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactSelectDemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
