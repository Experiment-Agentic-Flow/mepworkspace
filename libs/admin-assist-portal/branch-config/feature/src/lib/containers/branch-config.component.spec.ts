import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BranchConfigComponent } from './branch-config.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('BranchConfigComponent', () => {
  let component: BranchConfigComponent;
  let fixture: ComponentFixture<BranchConfigComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BranchConfigComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(BranchConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
