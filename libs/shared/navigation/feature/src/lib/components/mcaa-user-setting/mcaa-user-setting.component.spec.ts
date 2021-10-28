import { ComponentFixture, TestBed } from '@angular/core/testing';

import { McaaUserSettingComponent } from './mcaa-user-setting.component';

describe('McaaUserSettingComponent', () => {
  let component: McaaUserSettingComponent;
  let fixture: ComponentFixture<McaaUserSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ McaaUserSettingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(McaaUserSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
