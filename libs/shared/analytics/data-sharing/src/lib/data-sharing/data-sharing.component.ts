import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GetProfileResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/get-profile-response-model';
import { PostDataSharingPreferenceResponseModel } from 'libs/shared/analytics/data-sharing/src/lib/data-sharing/models/post-data-sharing-preference-response-model';
import { DataSharingConfig } from 'libs/shared/analytics/data-sharing/src/lib/config/data-sharing-config';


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
  @Input() accepted = false;
  @Input() uuid ='';
  @Output() acceptedResponse = new EventEmitter();
  @Output() rejectedResponse = new EventEmitter();
  @Output() errorResponse = new EventEmitter();
  
  public profileUrl = `${this.dataSharingConfig.profilesBaseUrl}}profiles/users/${this.uuid}/relations`;

  ngOnInit(): void {
  }
  

  public submitDataSharingPreference() {
    console.log('accepted', this.accepted)
    this.http.get<GetProfileResponseModel>(`${this.dataSharingConfig.profilesBaseUrl}profiles/users/me`).subscribe((response: GetProfileResponseModel) => {
      this.http.post<PostDataSharingPreferenceResponseModel>(this.profileUrl, {
        context:response.trn,
        targetProfileTrn: "trn:profiles:consents:dec4a9a7-1e8b-4e12-8767-472acaa69548",
        relationName:  String(this.accepted),
        attributes: {}
      }).subscribe(
        () => this.accepted? this.acceptedResponse.emit() : this.rejectedResponse.emit(),
        () => this.errorResponse.emit()
      )
    }, () =>{
      this.errorResponse.emit()
    })
  }
}