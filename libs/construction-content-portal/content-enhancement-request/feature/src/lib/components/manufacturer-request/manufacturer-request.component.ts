import { Component, OnInit } from '@angular/core';
import manufacturerRequestMock from '../../assets/json/manufacturer-mock.json';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';

@Component({
  selector: 'mep-manufacturer-request',
  templateUrl: './manufacturer-request.component.html',
  styleUrls: ['./manufacturer-request.component.scss']
})
export class ManufacturerRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public manufacturerRequestData = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  constructor( ) { }

  ngOnInit(): void {
    this.onmanufacturerRequestPopulateData();
  }

  public onmanufacturerRequestPopulateData(){
    this.manufacturerRequestData = manufacturerRequestMock;
  }

  public approvalStatus(cell, i): void {
    cell.data.status[i].state === ApprovalStatusEnum.Approved
      ? (cell.data.status[i].state = ApprovalStatusEnum.NotApproved)
      : (cell.data.status[i].state = ApprovalStatusEnum.Approved);

      this.submitButtonStatus = false;
      this.manufacturerRequestData.filter(res=>{
        res.status.filter(r=>{
          if(r.state === ApprovalStatusEnum.NotApproved){
            this.submitButtonStatus = true;
            return
          }
        })
      })

  }

}
