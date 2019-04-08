import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CostLibraryComponent } from './cost-library.component';

describe('CostLibraryComponent', () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CostLibraryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
