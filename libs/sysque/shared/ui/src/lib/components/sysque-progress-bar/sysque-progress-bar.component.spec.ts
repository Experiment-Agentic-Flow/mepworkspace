import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertType } from '../../enums/alert-types';
import { SysqueProgressBarComponent } from './sysque-progress-bar.component';
describe('SysqueAlertComponent', () => {
  let component: SysqueProgressBarComponent;
  let fixture: ComponentFixture<SysqueProgressBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueProgressBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueProgressBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

});