import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalsubcontractorComponent } from './finalsubcontractor.component';

describe('FinalsubcontractorComponent', () => {
  let component: FinalsubcontractorComponent;
  let fixture: ComponentFixture<FinalsubcontractorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalsubcontractorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalsubcontractorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
