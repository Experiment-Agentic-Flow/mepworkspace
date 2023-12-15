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
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDetailsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set showMore to false', () => {
    component.showMoreClick();
    expect(component.showMore).toBeFalse();
  });
});
