import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssembliesTakeoffComponent } from './assemblies-takeoff.component';

describe('AssembliesTakeoffComponent', () => {
  let component: AssembliesTakeoffComponent;
  let fixture: ComponentFixture<AssembliesTakeoffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssembliesTakeoffComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
