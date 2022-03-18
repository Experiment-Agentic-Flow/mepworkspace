import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkTakeoffToastComponent } from './link-takeoff-toast.component';

describe('LinkTakeoffToastComponent', () => {
  let component: LinkTakeoffToastComponent;
  let fixture: ComponentFixture<LinkTakeoffToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LinkTakeoffToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkTakeoffToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
