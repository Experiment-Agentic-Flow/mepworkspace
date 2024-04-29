import { Component, Input } from '@angular/core';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-save-overlay-modal',
  templateUrl: './save-overlay-modal.component.html',
  styleUrls: ['./save-overlay-modal.component.scss'],
})
export class SaveOverlayModalComponent {
  // existingOverlays$ = of([]); 
  // input = this.createInput();
  // initialData = { 
  //   title: '', 
  //   label: '', 
  //   input: this.input, 
  //   cancel:'', 
  //   submit: '', 
  //   existingOverlays$: this.existingOverlays$, 
  //   submitButtonIsEnabled: () => false,
  // };

  // createInput(): HTMLInputElement {
  //   let input = {...document.createElement('input')};

  //   input['mepUniqueItemName'] = input;
  //   input['sourceListToCompare'] = this.existingOverlays$;
  //   input['ignoreInitialItemName'] = true;
    
  //   return input;
  // }

  @Input() data: any;// = this.initialData;

  constructor() {}
}
