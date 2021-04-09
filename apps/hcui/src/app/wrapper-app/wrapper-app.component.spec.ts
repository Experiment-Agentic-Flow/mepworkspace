import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WrapperAppComponent } from './wrapper-app.component';

describe('WrapperAppComponent', () => {
  let component: WrapperAppComponent;
  let fixture: ComponentFixture<WrapperAppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WrapperAppComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
