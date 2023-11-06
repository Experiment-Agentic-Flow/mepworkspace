import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyBomsComponent } from './my-boms.component';

describe('MyBomsComponent', () => {
  let component: MyBomsComponent;
  let fixture: ComponentFixture<MyBomsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MyBomsComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MyBomsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
