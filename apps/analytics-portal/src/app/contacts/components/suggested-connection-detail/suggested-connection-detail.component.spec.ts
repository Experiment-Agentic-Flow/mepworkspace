import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ComponentLoaderFactory } from 'ngx-bootstrap/component-loader';
import { BsModalService } from 'ngx-bootstrap/modal';
import { of } from 'rxjs';
import { ContactViewModel } from 'src/app/models/contact-view-model';
import { ContactService } from 'src/app/services/contact.service';
import { ModalService } from 'src/app/services/modal.service';
import { StateService } from 'src/app/services/state.service';
import { MockContactService } from 'src/testing/mocks/mock-contacts-service';
import { MockModalService } from 'src/testing/mocks/mock-modal.service';
import { MockStateService } from 'src/testing/mocks/mock-state.service';

import { SuggestedConnectionDetailComponent } from './suggested-connection-detail.component';

describe('SuggestedConnectionDetailComponent', () => {
  let component: SuggestedConnectionDetailComponent;
  let fixture: ComponentFixture<SuggestedConnectionDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuggestedConnectionDetailComponent ],
      providers: [ {provide: ContactService, useClass: MockContactService}, { provide: StateService, useClass:  MockStateService } ],
      imports: [HttpClientModule, RouterTestingModule]
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SuggestedConnectionDetailComponent);
    component = fixture.componentInstance;
    component.viewModel = new ContactViewModel();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form', () => {
    component.initForm();
    expect(component.invitationForm).toBeTruthy();
  });

  it('should submit form when the button is clicked', () => {
    component.viewModel = new ContactViewModel();
    component.viewModel.senderContactId = '4a687412-e5b9-42de-9b0c-43c26696f0fc';
    component.viewModel.receiverContactId = '4127538e-ada8-47e6-a341-ca3d66534836';
    component.viewModel.message = 'hello';
    component.invitationForm.value.message = 'hello';
    const stateSpy = spyOn(component.stateService, 'showModalProgress');
    const contactSpy = spyOn(component.contactService, 'createContact').and.returnValue(of());

    fixture.detectChanges();
    console.log(fixture.debugElement.nativeElement.querySelector('#send-btn'));

    fixture.debugElement.nativeElement.querySelector('#send-btn').click();

    expect(stateSpy).toHaveBeenCalledWith('Updating Status...');
    expect(contactSpy).toHaveBeenCalledWith('4a687412-e5b9-42de-9b0c-43c26696f0fc', '4127538e-ada8-47e6-a341-ca3d66534836', 'hello');
  });
});
