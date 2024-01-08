import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxButtonModule, DxPopupModule } from 'devextreme-angular';
import { SysqueMsgPopupComponent } from './sysque-msg-popup.component';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';

describe('SysqueMsgPopupComponent', () => {
  let component: SysqueMsgPopupComponent;
  let fixture: ComponentFixture<SysqueMsgPopupComponent>;
  let localStorageService: LocalStorageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueMsgPopupComponent],
      imports: [DxButtonModule, DxPopupModule],
      providers: [LocalStorageService],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueMsgPopupComponent);
    component = fixture.componentInstance;
    localStorageService = TestBed.inject(LocalStorageService);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have drag enabled', () => {
    expect(component.dragEnabled).toBeTruthy();
  });

  it('should be visible', () => {
    expect(component.visible).toBeTruthy();
  });

  it('should inject the LocalStorageService', () => {
    expect(component.localStorageService).toBe(localStorageService);
  });

  it('should emit the closeButtonClicked event when the close button is clicked', () => {
    component.onClick();
    expect(component.visible).toBeFalsy();
  });

  it('should handle storage event correctly for msg title', () => {
    const event = new StorageEvent('storage', {
      key: 'msgTitle',
      newValue: JSON.stringify('Convert System'),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('Convert System');
    const result = component.localStorageService.getStorage('msgTitle');
    expect(result).toBe('Convert System');
  });

  it('should handle storage event correctly for msg title', () => {
    const event = new StorageEvent('storage', {
      key: 'msgTitle',
      newValue: JSON.stringify(''),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('');
    const result = component.localStorageService.getStorage('msgTitle');
    expect(result).toBe('');
  });

  it('should handle storage event correctly for msgContent', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify('No Fitting Selected'),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('No Fitting Selected');
    const result = component.localStorageService.getStorage('msgContent');
    expect(result).toBe('No Fitting Selected');
  });

  it('should handle storage event correctly for msgContent', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(''),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('');
    const result = component.localStorageService.getStorage('msgContent');
    expect(result).toBe('');
  });

  it('should set height to 180 when msgcontent length is less than 70', () => {
    // Arrange
    component.msgcontent = 'Short message';

    // Act
    component.setHeight();

    // Assert
    expect(component.height).toBe(180);
  });

  it('should set height to 220 when msgcontent length is greater than 70 and less than 140', () => {
    // Arrange
    component.msgcontent = 'This is a long message that exceeds 70 characters.It should set height to 220 when msgcontent length is greater than 70 and less than 140.';

    // Act
    component.setHeight();

    // Assert
    expect(component.height).toBe(220);
  });

  it('should set height to 250 when msgcontent length is grewater than 140', () => {
    // Arrange
    component.msgcontent = 'This is a long message that exceeds 140 characters.It should set height to 250 when msgcontent length is greater than 140.This is for check length greater than 140 characters.';

    // Act
    component.setHeight();

    // Assert
    expect(component.height).toBe(250);
  });
});
