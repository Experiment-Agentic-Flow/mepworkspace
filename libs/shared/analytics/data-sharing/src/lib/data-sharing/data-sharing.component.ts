import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { switchMap } from 'rxjs/operators';

import { PostUserRelatoinResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/post-user-relation-response-model';
import { DataSharingConfig } from 'libs/shared/analytics/data-sharing/src/lib/config/data-sharing-config';
import { GetUserRelationsResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/get-user-relations-response-model';
import { of } from 'rxjs';
import { DeleteUserRelationResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/delete-user-relation-response-model';


@Component({
  selector: 'mep-data-sharing',
  templateUrl: './data-sharing.component.html',
  styleUrls: ['./data-sharing.component.scss']
})
export class DataSharingComponent implements OnInit {

  constructor(public http: HttpClient, @Inject(DataSharingConfig) public dataSharingConfig: DataSharingConfig) {}

  
  @Input() imagePath = '';
  @Input() logoPath = '';
  @Input() title = '';
  @Input() text = '';
  @Input() buttonText = '';
  @Input() userUuid ='';
  @Output() acceptedResponse = new EventEmitter();
  @Output() rejectedResponse = new EventEmitter();
  @Output() errorResponse = new EventEmitter();

  public consentRelationUuid: string | null = null;
  public disableSubmit = true;
  public accepted = false;


  ngOnInit(): void {
    this.getUserRelations().pipe(switchMap(response => {
      response.relations.forEach((relation) => {
        const accepted = relation.targetProfileTrn === this.dataSharingConfig.acceptedConsentTrn;
        const rejected = relation.targetProfileTrn === this.dataSharingConfig.rejectedConsentTrn;
        if(accepted || rejected) {
          this.accepted = accepted;
          this.consentRelationUuid = relation.uuid;
        }
      });
      console.log(this.consentRelationUuid)
      return this.consentRelationUuid? this.deleteUserRelation(this.consentRelationUuid): of(null)
    })).subscribe(
      (response) => {
        this.consentRelationUuid = null;
        this.disableSubmit = false;
      },
      () => {
        this.errorResponse.emit();
      }
    )
  }

  public getUserRelations() {
    return this.http.get<GetUserRelationsResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/users/${this.userUuid}/relations/_filter`)
  }
  
  public deleteUserRelation(relationUuid: string) {
    return this.http.delete<DeleteUserRelationResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/relations/${relationUuid}`)
  }

  public postUserRelation() {
    return this.http.post<PostUserRelatoinResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}/profiles/users/${this.userUuid}/relations`, {
      context: `trn:profiles:users:${this.userUuid}`,
      targetProfileTrn: this.accepted? this.dataSharingConfig.acceptedConsentTrn : this.dataSharingConfig.rejectedConsentTrn,
      relationName:  'provides',
      attributes: {}
    })
    .subscribe(
      () => {
        console.log('accepted')
        this.accepted? this.acceptedResponse.emit() : this.rejectedResponse.emit()
      },
      () => this.errorResponse.emit()
    )
  }
}
