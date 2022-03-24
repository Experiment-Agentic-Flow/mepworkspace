import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ContactViewModel } from '../../../../../src/app/models/contact-view-model';
import { ContactService } from '../../../../../src/app/services/contact.service';
import { StateService } from '../../../../../src/app/services/state.service';

@Component({
  selector: 'app-suggested-connection-detail',
  templateUrl: './suggested-connection-detail.component.html',
  styleUrls: ['./suggested-connection-detail.component.scss'],
})
export class SuggestedConnectionDetailComponent implements OnInit, OnDestroy {
  @Input() viewModel: ContactViewModel;
  @Output() statusChangeEvent = new EventEmitter<boolean>();

  public invitationForm: FormGroup;
  private subscriptions = [];

  constructor(public contactService: ContactService, public stateService: StateService) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initForm() {
    this.invitationForm = new FormGroup({
      message: new FormControl(),
    });
  }

  submitInvitation() {
    this.stateService.showModalProgress('Updating Status...');
    this.subscriptions.push(
      this.contactService
        .createContact(
          this.viewModel.senderContactId,
          this.viewModel.receiverContactId,
          this.invitationForm.value.message
        )
        .subscribe(
          (res) => {
            this.statusChangeEvent.emit(true);
          },
          (err) => {
            this.statusChangeEvent.emit(false);
          }
        )
    );
  }
}
