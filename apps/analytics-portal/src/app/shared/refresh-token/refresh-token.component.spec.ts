import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MockIdentityService } from '../../../testing/mocks/mock-identity-service';
import { MockModalService } from '../../../testing/mocks/mock-modal.service';
import { MockStateService } from '../../../testing/mocks/mock-state.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { StateService } from '../../../../src/app/services/state.service';
import { ModalService } from '../../services/modal.service';
import { RefreshTokenComponent } from './refresh-token.component';

describe('RefreshTokenComponent', () => {
  const mockIdentityService = {
    refreshAcessToken: jest.fn(),
    logout: jest.fn(),
  };

  const mockStateService = {
    hideModalRefreshToken: jest.fn()
  };

  let component: RefreshTokenComponent;
  let fixture: ComponentFixture<RefreshTokenComponent>;
  let compiled;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RefreshTokenComponent],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: ModalService, useClass: MockModalService },
        provideZoneChangeDetection()
      ],
      imports: [ModalModule.forRoot()]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RefreshTokenComponent);
    component = fixture.componentInstance;
    compiled = fixture.debugElement.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should convert milliseconds to minutes and seconds', () => {
    expect(component.millisToMinutesAndSeconds(300000)).toEqual('5:00');
  });

  it('should convert milliseconds to minutes and seconds with a 2-digit seconds component', () => {
    expect(component.millisToMinutesAndSeconds(30000)).toEqual('0:30');
  });

  it('should emit a refresh event when the refresh button is clicked', () => {
    jest.spyOn(component.refreshEvent, 'emit').mockImplementation(() => {});
    component.refreshToken();
    expect(component.refreshEvent.emit).toHaveBeenCalled();
  });

  it('should decrement the time property by 1000 when calling handleInterval', () => {
    const time = component.time;
    component.handleInterval();
    expect(component.time).toEqual(time - 1000);
  });

  it('should call modalService.hideAll when calling handleInterval when timer <= 0', () => {
    jest.spyOn(component.modalService, 'hideAll').mockImplementation(() => {});
    component.time = 500;
    component.handleInterval();
    expect(component.modalService.hideAll).toHaveBeenCalled();
  });

  it('should call identityService.logout when calling handleInterval when timer <= 0', () => {
    jest.spyOn(component.identityService, 'logout').mockImplementation(() => {});
    component.time = 500;
    component.handleInterval();
    expect(component.identityService.logout).toHaveBeenCalled();
  });
});
