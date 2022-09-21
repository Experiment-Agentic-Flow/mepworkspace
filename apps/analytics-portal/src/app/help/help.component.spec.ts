import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { OAuthModule } from 'angular-oauth2-oidc';
import { BsModalRef, ModalModule } from 'ngx-bootstrap/modal';
import { MockCustomerService } from '../../../src/testing/mocks/mock-customer.service';
import { MockIdentityService } from '../../../src/testing/mocks/mock-identity-service';
import { MockReleaseNoteService } from '../../../src/testing/mocks/mock-release-notes.service';
import { MockStateService } from '../../../src/testing/mocks/mock-state.service';
import { MockSubscriptionService } from '../../../src/testing/mocks/mock-subscription.service';
import { MockUserService } from '../../../src/testing/mocks/mock-user.service';
import { MockVersionService } from '../../../src/testing/mocks/mock-version-service';
import { AboutComponent } from '../home/components/about/about.component';
import { ProfileComponent } from '../home/components/profile/profile.component';
import { SubscriptionsComponent } from '../home/components/subscriptions/subscriptions.component';
import { CustomerRole } from '../models/customer-role';
import { CustomerService } from '../services/customer.service';
import { IdentityService } from '../services/identity.service';
import { ModalService } from '../services/modal.service';
import { ReleaseNotesService } from '../services/release-notes.service';
import { StateService } from '../services/state.service';
import { SubscriptionsService } from '../services/subscriptions.service';
import { UserService } from '../services/user.service';
import { VersionService } from '../services/version.service';
import { TermsOfServiceComponent } from '../shared/terms-of-service/terms-of-service.component';
import { ContactInformationComponent } from './components/contact-information/contact-information.component';
import { ReleaseNotesComponent } from './components/release-notes/release-notes.component';
import { HelpComponent } from './help.component';
import { HttpClientModule } from '@angular/common/http';
import { EventEmitter } from '@angular/core';
import { MockComponent } from 'ng-mocks';
import { MockModalService } from '../../testing/mocks/mock-modal.service';
import { MockReportsService } from '../../testing/mocks/mock-reports.service';
import { ReportsService } from '../services/reports.service';


describe('HelpComponent', () => {
  let component: HelpComponent;
  let fixture: ComponentFixture<HelpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpComponent,
        MockComponent(ContactInformationComponent),
        MockComponent(ReleaseNotesComponent),
        MockComponent(ProfileComponent),
        MockComponent(AboutComponent),
        MockComponent(TermsOfServiceComponent),
        MockComponent(SubscriptionsComponent),],
      providers: [
        { provide: StateService, useClass: MockStateService },
        { provide: ReleaseNotesService, useClass: MockReleaseNoteService },
        { provide: CustomerService, useClass: MockCustomerService },
        { provide: VersionService, useClass: MockVersionService },
        { provide: UserService, useClass: MockUserService },
        { provide: SubscriptionsService, useClass: MockSubscriptionService },
        { provide: IdentityService, useClass: MockIdentityService },
        { provide: ModalService, useClass: MockModalService},
        { provide: ReportsService, useClass: MockReportsService},
        { provide: CustomerService, useClass: MockCustomerService }
      ],
      imports: [OAuthModule.forRoot(), RouterModule.forRoot([]), HttpClientModule]

    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HelpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalReleaseNotes', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalReleaseNotes('Manufacturer');
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should show a modal window when openModalReleaseNotes is called', () => {
    component.openModalReleaseNotes('Manufacturer');
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(ReleaseNotesComponent));
    component.closeModal();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalContactInfo', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalContactInfo();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should show a modal window when openModalContactInfo is called', () => {
    component.openModalContactInfo();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(ContactInformationComponent));
    component.closeModal();
  });

  it('should show the appropriate cards for the internal user role when calling calculateCardVisibility()', async () => {
    component.calculateCardVisibility(CustomerRole.internal);
    fixture.detectChanges();

    const card1 = fixture.debugElement.query(By.css('#manfGuideCard'));
    const card2 = fixture.debugElement.query(By.css('#scoreCard'));
    const card3 = fixture.debugElement.query(By.css('#manfReleaseCard'));
    const card4 = fixture.debugElement.query(By.css('#introCard'));
    const card5 = fixture.debugElement.query(By.css('#contentPlacementCard'));
    const card6 = fixture.debugElement.query(By.css('#contGuideCard'));
    const card7 = fixture.debugElement.query(By.css('#distGuideCard'));
    const contCardTitle = fixture.debugElement.query(By.css('#contractorGuideTitle'));

    expect(card1).toBeTruthy();
    expect(card2).toBeTruthy();
    expect(card3).toBeTruthy();
    expect(card4).toBeTruthy();
    expect(card5).toBeTruthy();
    expect(card6).toBeTruthy();
    expect(card7).toBeTruthy();
    expect(contCardTitle.nativeElement.innerHTML).toContain('Contractor');
  });

  it('should show the appropriate cards for the manufacturer user role when calling calculateCardVisibility()', async () => {
    component.calculateCardVisibility(CustomerRole.manufacturer);
    fixture.detectChanges();

    const card1 = fixture.debugElement.query(By.css('#manfGuideCard'));
    const card2 = fixture.debugElement.query(By.css('#scoreCard'));
    const card3 = fixture.debugElement.query(By.css('#manfReleaseCard'));
    const card4 = fixture.debugElement.query(By.css('#introCard'));
    const card5 = fixture.debugElement.query(By.css('#contentPlacementCard'));

    expect(card1).toBeTruthy();
    expect(card2).toBeTruthy();
    expect(card3).toBeTruthy();
    expect(card4).toBeTruthy();
    expect(card5).toBeTruthy();
  });

  it('should show the appropriate cards for the distributor user role when calling calculateCardVisibility()', async () => {
    component.calculateCardVisibility(CustomerRole.distributor);
    fixture.detectChanges();

    const card1 = fixture.debugElement.query(By.css('#distGuideCard'));
    const card2 = fixture.debugElement.query(By.css('#scoreCard'));
    const card3 = fixture.debugElement.query(By.css('#distReleaseCard'));
    const card4 = fixture.debugElement.query(By.css('#introCard'));
    const card5 = fixture.debugElement.query(By.css('#contentPlacementCard'));

    expect(card1).toBeTruthy();
    expect(card2).toBeFalsy();
    expect(card3).toBeFalsy();
    expect(card4).toBeFalsy();
    expect(card5).toBeFalsy();
  });

  it('should show the appropriate cards for the contractor user role when calling calculateCardVisibility()', async () => {
    component.calculateCardVisibility(CustomerRole.contractor);
    fixture.detectChanges();

    const card1 = fixture.debugElement.query(By.css('#contGuideCard'));
    const card2 = fixture.debugElement.query(By.css('#scoreCard'));
    const card3 = fixture.debugElement.query(By.css('#contReleaseCard'));
    const card4 = fixture.debugElement.query(By.css('#introCard'));
    const card5 = fixture.debugElement.query(By.css('#contentPlacementCard'));
    const contCardTitle = fixture.debugElement.query(By.css('#contractorGuideTitle'));

    expect(card1).toBeTruthy();
    expect(card2).toBeFalsy();
    expect(card3).toBeFalsy();
    expect(card4).toBeFalsy();
    expect(card5).toBeFalsy();
    expect(contCardTitle.nativeElement.innerHTML).not.toContain('Contractor');
  });

  it('should show a modal window when openModalProfile is called', () => {
    component.openModalProfile();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(ProfileComponent));
    component.closeModal();
  });

  it('should show a modal window when openModalTerms is called', () => {
    component.openModalTerms();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(TermsOfServiceComponent));
    component.closeModal();
  });

  it('should show a modal window when openModalSubscriptions is called', () => {
    component.openModalSubscriptions();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(SubscriptionsComponent));
    component.closeModal();
  });

  it('should show a modal window when openModalAbout is called', () => {
    component.openModalAbout();
    expect(component.bsModalRef).toBeDefined();
    expect(component.bsModalRef.content).toBeDefined();
    expect(component.bsModalRef.content).toEqual(jasmine.any(AboutComponent));
    component.closeModal();
  });

  it('should do nothing with a modal window when closeModal is called before any openModal method', () => {
    component.bsModalRef = null;
    component.closeModal();
    expect(component.bsModalRef).toBeNull();
  });

  it('should hide the modal window when closeModal is called after any openModal method', () => {
    const mock = TestBed.inject(ModalService);
    const spy = spyOn(mock, 'hide');
    component.openModalProfile();
    component.closeModal();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalProfile', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalProfile();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalAbout', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalAbout();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalSubscriptions', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalSubscriptions();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  it('should hide the modal window when the closeEvent is fired after calling openModalTerms', () => {
    const spy = spyOn(component, 'closeModal');
    component.openModalTerms();
    component.bsModalRef.content.closeEvent.emit();
    expect(spy).toHaveBeenCalled();
  });

  // it('should open the dataSharing Modal on openModalDataSharing', fakeAsync(() => {
  //   const mockModalRef = new BsModalRef();
  //   mockModalRef.content = {
  //     acceptedResponse: new EventEmitter(),
  //     rejectedResponse: new EventEmitter(),
  //     acceptSubmitted: new EventEmitter(),
  //     rejectSubmitted: new EventEmitter(),
  //     errorResponse: new EventEmitter(),
  //     closeEvent: new EventEmitter()
  //   };

  //   const showModalSpy = spyOn(component.modalService, 'show').and.returnValue(mockModalRef);

  //   component.openModalDataSharing();
  //   tick();

  //   expect(showModalSpy).toHaveBeenCalled();
  // }));
});
