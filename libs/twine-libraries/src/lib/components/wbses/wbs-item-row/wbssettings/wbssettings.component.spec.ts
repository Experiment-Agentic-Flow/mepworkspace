import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSettingsComponent } from './wbssettings.component';


describe('WbssettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WbsSettingsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
