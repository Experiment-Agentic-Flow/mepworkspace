import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingtabsComponent } from './settingtabs.component';

describe('SettingtabsComponent', () => {
  let component: SettingtabsComponent;
  let fixture: ComponentFixture<SettingtabsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SettingtabsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingtabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
