import { TestBed } from '@angular/core/testing';
import { ProjectsComponent } from './projects.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedProjectsDesktopUiProjectsDataAccessModule } from '@hcworkspace/spdui/projects/data-access';

describe('ProjectsComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectsComponent],
      imports: [TranslocoTestingModule, ReactiveFormsModule, FormsModule, SharedProjectsDesktopUiProjectsDataAccessModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    }).compileComponents();
  });


  it('should create', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });
});
