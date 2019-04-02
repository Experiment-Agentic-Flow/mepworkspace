import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BlendedrateComponent } from './blendedrate.component';

describe('BlendedrateComponent', () => {
  let component: BlendedrateComponent;
  let fixture: ComponentFixture<BlendedrateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BlendedrateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BlendedrateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
