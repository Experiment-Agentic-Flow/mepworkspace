import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewCostLibraryComponent } from './newcostlibrary.component';

describe('NewCostLibraryComponent', () => {
  let component: NewCostLibraryComponent;
  let fixture: ComponentFixture<NewCostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewCostLibraryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewCostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
