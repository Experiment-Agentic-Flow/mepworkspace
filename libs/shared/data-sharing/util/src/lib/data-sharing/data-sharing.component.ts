import { Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { switchMap } from 'rxjs/operators';
import { PostUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/post-user-relation-response-model';
import { DataSharingConfig } from 'libs/shared/data-sharing/util/src/lib/config/data-sharing-config';
import { GetUserRelationsResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/get-user-relations-response-model';
import { DeleteUserRelationResponseModel } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/delete-user-relation-response-model';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Relation } from 'libs/shared/data-sharing/util/src/lib/data-sharing/models/relation-model';


@Component({
  selector: 'mep-data-sharing',
  templateUrl: './data-sharing.component.html',
  styleUrls: ['./data-sharing.component.scss']
})
export class DataSharingComponent implements OnInit, OnDestroy {

  constructor(public http: HttpClient, @Inject(DataSharingConfig) public dataSharingConfig: DataSharingConfig) {}
  
  @Input() imagePath = '';
  @Input() logoPath = '';
  @Input() title = '';
  @Input() text = '';
  @Input() buttonText = '';
  @Input() userUuid = '';
  @Input() closeButton = false;
  @Output() acceptedResponse = new EventEmitter();
  @Output() rejectedResponse = new EventEmitter();
  @Output() acceptSubmitted = new EventEmitter();
  @Output() rejectSubmitted = new EventEmitter();
  @Output() errorResponse = new EventEmitter();
  @Output() closeEvent = new EventEmitter();

  public consentRelationUuid: string | null = null;
  public disableSubmit = true;
  public accepted = false;
  public subscriptions: Subscription[] = [];


  ngOnInit(): void {
    setTimeout (() => this.subscriptions.push(this.getUserRelations().subscribe(response => {
      response.relations.forEach((relation) => {
        const accepted = relation.targetProfileTrn === this.dataSharingConfig.acceptedConsentTrn;
        const rejected = relation.targetProfileTrn === this.dataSharingConfig.rejectedConsentTrn;
        if(accepted || rejected) {
          this.consentRelationUuid = relation.uuid;
          if(accepted) {
            this.acceptedResponse.emit();
            this.accepted = true;
          } else {
            this.rejectedResponse.emit();
          }
        }
      });
    },
    () => {
      this.errorResponse.emit()
    })), 0)
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe())
  }

  public getUserRelations() {
    return this.http.get<GetUserRelationsResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/users/${this.userUuid}/relations/_filter`)
  }
  
  public deleteUserRelation(relationUuid: string) {
    return this.http.delete<DeleteUserRelationResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/relations/${relationUuid}`)
  }

  public postUserRelation() {
    return this.http.post<PostUserRelationResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/users/${this.userUuid}/relations`, {
      context: `trn:profiles:users:${this.userUuid}`,
      targetProfileTrn: this.accepted? this.dataSharingConfig.acceptedConsentTrn : this.dataSharingConfig.rejectedConsentTrn,
      relationName:  'provides',
      attributes: {}
    })
  }

  public submitNewUserRelation() {
    if(this.consentRelationUuid) {
      this.deleteUserRelation(this.consentRelationUuid)
      .pipe(switchMap(() => {
        return this.postUserRelation();
      }))
      .subscribe(() => {
          this.accepted? this.acceptSubmitted.emit() : this.rejectSubmitted.emit();
        },
        () => {
          this.errorResponse.emit();
        }
      )
    } else {
      this.postUserRelation();
    }
  }

  public close() {
    this.closeEvent.emit();
  }
}
