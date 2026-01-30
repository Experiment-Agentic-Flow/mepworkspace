import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeveloperBranchConfigComponent } from './developer-branch-config.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('DeveloperBranchConfigComponent', () => {
  let component: DeveloperBranchConfigComponent;
  let fixture: ComponentFixture<DeveloperBranchConfigComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeveloperBranchConfigComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DeveloperBranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
