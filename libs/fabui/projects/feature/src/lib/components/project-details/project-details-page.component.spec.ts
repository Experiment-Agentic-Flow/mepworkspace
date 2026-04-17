import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ProjectDetailsPageComponent } from './project-details-page.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  template: '',
})
class MockProjectDetailsComponent {}

describe('ProjectDetailsPageComponent', () => {
  let component: ProjectDetailsPageComponent;
  let fixture: ComponentFixture<ProjectDetailsPageComponent>;

  beforeEach(async () => {
    TestBed.overrideComponent(ProjectDetailsPageComponent, {
      remove: { imports: [ProjectDetailsComponent] },
      add: { imports: [MockProjectDetailsComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [ProjectDetailsPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the page layout container', () => {
    const layout = fixture.debugElement.query(By.css('.project-details__layout-container'));

    expect(layout).toBeTruthy();
  });

  it('should render the project details child component', () => {
    const details = fixture.debugElement.query(By.css('fabui-project-details'));

    expect(details).toBeTruthy();
  });
});
