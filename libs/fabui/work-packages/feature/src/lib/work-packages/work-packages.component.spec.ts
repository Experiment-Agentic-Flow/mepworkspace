import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from '@jest/globals';
import { WorkPackagesComponent } from './work-packages.component';

describe('WorkPackagesComponent', () => {
  let fixture: ComponentFixture<WorkPackagesComponent>;
  let component: WorkPackagesComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPackagesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render placeholder text', () => {
    const content = fixture.nativeElement.textContent;
    expect(content).toContain('WorkPackagesFeature works!');
  });
});
