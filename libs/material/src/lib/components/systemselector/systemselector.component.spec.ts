import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemselectorComponent } from './systemselector.component';

describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemselectorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
