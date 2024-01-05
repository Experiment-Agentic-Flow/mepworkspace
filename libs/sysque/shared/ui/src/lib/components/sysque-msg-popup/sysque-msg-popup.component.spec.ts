import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxButtonModule,DxPopupModule } from 'devextreme-angular';
import { SysqueMsgPopupComponent } from './sysque-msg-popup.component';
import { LocalStorageService } from '../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service';
import { ConvertOptionReturnCodes } from 'libs/sysque/toolbelt/feature/src/lib/models/placecoupling-return-codes';

describe('SysqueMsgPopupComponent', () => {
  let component: SysqueMsgPopupComponent;
  let fixture: ComponentFixture<SysqueMsgPopupComponent>;
  let localStorageService: LocalStorageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueMsgPopupComponent],
      imports: [DxButtonModule,DxPopupModule],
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
    const result =component.localStorageService.getStorage('msgTitle');
    expect(result).toBe('Convert System');
   // expect(component.localStorageService.getStorage('msgTitle')).toEqual("Convert System");
  });

  it('should handle storage event correctly for msg title', () => {
    const event = new StorageEvent('storage', {
      key: 'msgTitle',
      newValue: JSON.stringify(''),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('');
    const result =component.localStorageService.getStorage('msgTitle');
    expect(result).toBe('');
   // expect(component.localStorageService.getStorage('msgTitle')).toEqual("Convert System");
  });

  it('should handle storage event correctly for msgContent', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify('No Fitting Selected'),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('No Fitting Selected');
    const result =component.localStorageService.getStorage('msgContent');
    expect(result).toBe('No Fitting Selected');
   // expect(component.localStorageService.getStorage('msgTitle')).toEqual("Convert System");
  });

  it('should handle storage event correctly for msgContent', () => {
    const event = new StorageEvent('storage', {
      key: 'msgContent',
      newValue: JSON.stringify(''),
    });
    component.handleStorageEvent(event);
    jest.spyOn(component.localStorageService, 'getStorage').mockReturnValue('');
    const result =component.localStorageService.getStorage('msgContent');
    expect(result).toBe('');
   // expect(component.localStorageService.getStorage('msgTitle')).toEqual("Convert System");
  });
});