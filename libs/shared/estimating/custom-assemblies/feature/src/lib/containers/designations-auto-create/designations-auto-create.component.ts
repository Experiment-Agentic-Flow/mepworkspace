import { Component, Input} from '@angular/core';


@Component({
    selector: 'mep-designations-auto-create',
    templateUrl: './designations-auto-create.component.html',
    styleUrls: ['./designations-auto-create.component.scss'],
    imports: [
       
    ],
    providers: [
        
    ]
})
export class DesignationsAutoCreateComponent {
  
  @Input() isVisible: boolean = false;
}
