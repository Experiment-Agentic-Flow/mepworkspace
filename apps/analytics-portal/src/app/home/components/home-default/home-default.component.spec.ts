import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { IdentityService } from '../../../services/identity.service';
import { MockIdentityService } from '../../../../testing/mocks/mock-identity-service';
import { MockModalService } from '../../../../testing/mocks/mock-modal.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { MockCustomerService } from '../../../../../src/testing/mocks/mock-customer.service';
import { MockStateService } from '../../../../../src/testing/mocks/mock-state.service';
import { CustomerService } from '../../../services/customer.service';
import { ModalService } from '../../../services/modal.service';
import { StateService } from '../../../services/state.service';
import { TermsOfServiceComponent } from '../../../shared/terms-of-service/terms-of-service.component';
import { AboutComponent } from '../../components/about/about.component';
import { ProfileComponent } from '../../../shared/profile/profile.component';
import { HomeDefaultComponent } from './home-default.component';

describe('HomeDefaultComponent', () => {
  let component: HomeDefaultComponent;
  let fixture: ComponentFixture<HomeDefaultComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeDefaultComponent],
      providers: [
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: StateService, useClass: MockStateService },
        { provide: IdentityService, useClass: MockIdentityService},
        { provide: ModalService, useClass: MockModalService },
        provideZoneChangeDetection()
      ],
      imports: [ModalModule.forRoot(), OAuthModule.forRoot(), HttpClientTestingModule, RouterModule.forRoot([])]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeDefaultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show a modal window when openModalProfile is called', () => {
    component.openModalProfile();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(expect.any(ProfileComponent));
    component.closeModal();
  });

  it('should show a modal window when openModalTerms is called', () => {
    component.openModalTerms();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(expect.any(TermsOfServiceComponent));
    component.closeModal();
  });

  it('should show a modal window when openModalAbout is called', () => {
    component.openModalAbout();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(expect.any(AboutComponent));
    component.closeModal();
  });

  it('should do nothing with a modal window when closeModal is called before any openModal method', () => {
    component.bsModalRef = null;
    component.closeModal();
    expect(component.bsModalRef).toBeNull();
  });

  it('should hide the modal window when closeModal is called after any openModal method', () => {
    const mock = TestBed.inject(ModalService);
    const spy = jest.spyOn(mock, 'hide');
    component.openModalProfile();
    component.closeModal();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalProfile', () => {
    const spy = jest.spyOn(component, 'closeModal');
    component.openModalProfile();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalAbout', () => {
    const spy = jest.spyOn(component, 'closeModal');
    component.openModalAbout();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalTerms', () => {
    const spy = jest.spyOn(component, 'closeModal');
    component.openModalTerms();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });
});
