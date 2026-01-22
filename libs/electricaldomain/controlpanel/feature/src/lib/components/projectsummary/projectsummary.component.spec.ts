import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ProjectSummaryComponent } from './projectsummary.component';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';

describe('ProjectSummaryComponent', () => {
  let component: ProjectSummaryComponent;
  let fixture: ComponentFixture<ProjectSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectSummaryComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      providers: [ProjectFacade,
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
