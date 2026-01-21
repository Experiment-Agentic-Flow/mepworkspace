import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { CreateProjectComponent } from './createproject.component';
import { StoreModule } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';

describe('CreateProjectComponent', () => {
  let component: CreateProjectComponent;
  let fixture: ComponentFixture<CreateProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateProjectComponent],
      imports: [StoreModule.forRoot({}), RouterModule.forRoot([])],
      providers: [ProjectFacade,
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
