import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserSettingsComponent } from './user-settings.component';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';

describe('UserSettingsComponent', () => {
  let component: UserSettingsComponent;
  let fixture: ComponentFixture<UserSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserSettingsComponent],
      imports: [DxPopupModule, DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct user initials', () => {
    component.userName = 'Sean Roanan';
    fixture.detectChanges();
    expect(component.userNameInitials).toBe('SR');
  });

  it('should toggle visibility', () => {
    expect(component.isVisible).toBe(false);
    component.toggle();
    expect(component.isVisible).toBe(true);  
    component.toggle();
    expect(component.isVisible).toBe(false); 
  });

  it('should log out and print message', () => {
    const consoleSpy = jest.spyOn(console, 'log');
    component.logOut();
    expect(consoleSpy).toHaveBeenCalledWith('Log out triggered');
  });
});
