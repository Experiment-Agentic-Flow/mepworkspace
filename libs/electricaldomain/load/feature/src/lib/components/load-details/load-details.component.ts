import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadTypeComponent } from "../load-type/load-type.component";
import { LoadLoadingComponent } from '../load-loading/load-loading.component';
import { LoadPhaseComponent } from "../load-phase/load-phase.component";

@Component({
    selector: 'mep-load-details',
    standalone: true,
    templateUrl: './load-details.component.html',
    styleUrls: ['./load-details.component.scss', '../../../../../../common/styles/common.styles.scss'],
    imports: [
        CommonModule,
        LoadTypeComponent,
        LoadLoadingComponent,
        LoadPhaseComponent
    ]
})
export class LoadDetailsComponent implements OnInit {  
  ngOnInit(): void {   
  }
}
