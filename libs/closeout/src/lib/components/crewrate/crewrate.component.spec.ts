import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CrewrateComponent } from './crewrate.component';

describe('CrewrateComponent', () => {
  let component: CrewrateComponent;
  let fixture: ComponentFixture<CrewrateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CrewrateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrewrateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
