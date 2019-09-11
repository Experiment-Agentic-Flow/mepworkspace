import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSettingsComponent } from './wbssettings.component';
import { TwineCommonModule } from 'libs/twine-libraries/src/lib/common/twine-common.module';
import { RouterTestingModule } from "@angular/router/testing"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';



xdescribe('WbssettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineCommonModule,RouterTestingModule],
      declarations: [ WbsSettingsComponent ],
      providers: [
       {provide: TwinePersistConfigService}
      ]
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
