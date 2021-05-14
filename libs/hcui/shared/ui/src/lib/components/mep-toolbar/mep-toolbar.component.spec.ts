import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MepToolbarComponent } from './mep-toolbar.component';

describe('MepToolbarComponent', () => {
  let component: MepToolbarComponent;
  let fixture: ComponentFixture<MepToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MepToolbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
