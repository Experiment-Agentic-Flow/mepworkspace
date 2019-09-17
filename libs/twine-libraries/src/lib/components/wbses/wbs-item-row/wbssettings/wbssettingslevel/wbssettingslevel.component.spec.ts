import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbssettingslevelComponent } from './wbssettingslevel.component';

xdescribe('WbssettingslevelComponent', () => {
  let component: WbssettingslevelComponent;
  let fixture: ComponentFixture<WbssettingslevelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WbssettingslevelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbssettingslevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
