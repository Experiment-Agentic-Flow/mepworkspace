import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter, Inject } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
import { GeneralExpensePayloadModel, GeneralExpenseViewModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { LOCALE_ID } from '@angular/core';
import { getLocaleCurrencySymbol } from '@angular/common';

@Component({
  selector: 'mep-generalexpense',
  templateUrl: './generalexpense.component.html',
  styleUrls: ['./generalexpense.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class GeneralExpenseComponent implements OnInit {

  @Input() generalExpense: Observable<GeneralExpensePayloadModel>;
  @Input() generalExpenseList: Observable<GeneralExpenseViewModel>;
  @Output() saveGeneralExpense: EventEmitter<GeneralExpensePayloadModel> = new EventEmitter();
   
   newGeneralExpense: GeneralExpenseViewModel = {
    id: null,
    estimateId: null,
    generalExpense: '[Add General Expense]',
    quantity: 0,
    cost: 0,
    initialTotal: 0,
    tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
    overhead: 0,
    markup: 0,
    adjustedTotal: 0,
    delete: false
  };

  currencyCode: string; 
  editing = {};
  selected: any[] = [];
  
  generwalExpensePayloadModel: GeneralExpensePayloadModel;
  rows: Observable<GeneralExpenseViewModel>;
  updatedGeneralExpensePayload: GeneralExpensePayloadModel
  rateTypes: string[];
  
  constructor(private toastService: ToastService, @Inject(LOCALE_ID) public locale: string) {
    this.addGeneralExpense = this.addGeneralExpense.bind(this);
  }

  ngOnInit() {
    this.currencyCode = getLocaleCurrencySymbol(this.locale);  
    this.rows = this.generalExpenseList;
    //devnote: so we can update and send to parent
    this.generalExpense.subscribe(x => {
      this.updatedGeneralExpensePayload = x;
    });
  }


  updateValue(event, cell, rowIndex) {
    const inputsAreValid: boolean = this.validateForm();
    //console.log('inline editing rowIndex', rowIndex)
    if (!inputsAreValid) {
      this.editing[rowIndex + '-' + cell] = false;
      //alert(cell + ' value is required');
      const msg = cell + ' value is required';
      this.toastService.warning(msg);
    }
    if (inputsAreValid) {
      this.editing[rowIndex + '-' + cell] = false;
      // this.rows[rowIndex][cell] = event.target.value;
      // this.rows = [...this.rows];
      this.generalExpense.subscribe(z => {

        this.rows.subscribe(y => {
          if (z.generalExpenseList[rowIndex].id === y[rowIndex].id) {
            z.generalExpenseList[rowIndex] = y[rowIndex];
            z.generalExpenseList[rowIndex][cell] = event.target.value;
            this.updatedGeneralExpensePayload = z;
          }
        });
      });
      this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
    }
    //console.log('UPDATED!', this.rows[rowIndex][cell]);
  }

  deleteGeneralExpense(rowIndex) {
    this.generalExpense.subscribe(x => {
      x.generalExpenseList[rowIndex].delete = true;
      this.updatedGeneralExpensePayload = x;
    });
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }


  addGeneralExpense() {
    this.updatedGeneralExpensePayload.generalExpenseList.push(this.newGeneralExpense);
    this.saveGeneralExpense.emit(this.updatedGeneralExpensePayload);
  }


  onSelect(event) {
    console.log('Event: select', event, this.selected);
  }

  onActivate(event) {
    console.log('Event: activate', event);
  }

  validateForm() {
    const check = document.getElementsByTagName('input');
    const len = check.length;

      for (let i = 0; i < len; i++) {
        if (check[i].value === '') {
          return false;
        };
        return true;
      };    
  }

}
