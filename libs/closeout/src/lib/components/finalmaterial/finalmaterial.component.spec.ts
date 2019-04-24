import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalmaterialComponent } from './finalmaterial.component';

describe('FinalmaterialComponent', () => {
  let component: FinalmaterialComponent;
  let fixture: ComponentFixture<FinalmaterialComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalmaterialComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
