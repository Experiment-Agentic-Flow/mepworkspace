import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectDistributorsGridComponent } from './project-distributors-grid.component';

describe('ProjectDistributorsGridComponent', () => {
  let component: ProjectDistributorsGridComponent;
  let fixture: ComponentFixture<ProjectDistributorsGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProjectDistributorsGridComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDistributorsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
