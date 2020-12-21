import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractsOverviewComponent } from './contracts-overview.component';

describe('ContractsOverviewComponent', () => {
  let component: ContractsOverviewComponent;
  let fixture: ComponentFixture<ContractsOverviewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ContractsOverviewComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContractsOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
