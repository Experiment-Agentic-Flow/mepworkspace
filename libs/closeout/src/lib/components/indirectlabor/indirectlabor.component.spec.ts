import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IndirectlaborComponent } from './indirectlabor.component';

describe('IndirectlaborComponent', () => {
  let component: IndirectlaborComponent;
  let fixture: ComponentFixture<IndirectlaborComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IndirectlaborComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IndirectlaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
