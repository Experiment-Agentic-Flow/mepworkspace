import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { ProjectDetailsGridComponent } from './project-details-grid.component';

describe('ProjectDetailsGridComponent', () => {
  let component: ProjectDetailsGridComponent;
  let fixture: ComponentFixture<ProjectDetailsGridComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDetailsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.showMore).toBeTrue();
  });
});
