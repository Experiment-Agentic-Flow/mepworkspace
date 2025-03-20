// moved to UI common

// import { Component, Input, Output, EventEmitter, ViewChildren, QueryList, AfterViewInit } from '@angular/core';
// import { FieldUtils, FocusHelper } from '@hcworkspace/ecui/utils-common';
// import { BsComboBoxComponent } from 'libs/ecui/ui-common/src/lib/components/bs-combobox/bs-combobox.component';

// //callback interfaces
// export interface IsChoosable {
//   // tslint:disable-next-line: callable-types
//   (item: object, fieldName: string): { isChoosableColumn: boolean, canOpenChooser: boolean; isReadOnly: boolean };
// }

// export class ChooseBoxData {
//   item: object; //the parent object
//   fieldName: string; //the path within item that we are choosing
//   title: string; //ui in choosebox
//   listNames: string[]; //ui in choosebox
//   placeholders: string[]; //hint in text input
//   lists: string[][]; //the strings to display in the lists
//   data: any[][]; //for the user of choosebox to store the objects corresponding to the contents of .lists
//   selections: number[]; //indexes within each list
// }

// export interface GetChooseBoxData {
//   // tslint:disable-next-line: callable-types
//   (item: object, fieldName: string, value: any): ChooseBoxData;
// }

// export class ChoiceSelected {
//   list: number;
//   index: number;
// }

// export interface ChooseBoxSelection {
//   // tslint:disable-next-line: callable-types
//   (choice: ChoiceSelected, data: ChooseBoxData): void;
// }

// export interface ChooseBoxAccept {
//   // tslint:disable-next-line: callable-types
//   (data: ChooseBoxData): void;
// }

// @Component({
  //   selector: 'twineworkspace-choose-box',
//   templateUrl: './choose-box.component.html',
//   styleUrls: ['./choose-box.component.scss']
//,
  standalone: false
})
// export class ChooseBoxComponent implements AfterViewInit {
//   constructor() {
//     this.focusHelper = new FocusHelper();
//   }

//   @ViewChildren('chooseboxcombobox') comboboxes: QueryList<BsComboBoxComponent>;

//   item: any;
//   fieldName = '';
//   title = 'Choose';
//   listNames: string[];
//   placeholders: string[];
//   unfilteredlists: string[][];
//   lists: string[][];
//   data: any[][];
//   selections: number[];
//   selectedValue: string[];
//   focusHelper: FocusHelper;

//   @Input() chooseBoxSelection: ChooseBoxSelection;
//   @Input() chooseBoxAccept: ChooseBoxAccept;

//   @Input() dontFilterFirstChoice = true; //allow keep (unassigned) choice when filter a list

//   @Output() close = new EventEmitter<boolean>();

//   // initializeSelections() {
//   //   if (this.selections && this.comboboxes) {
//   //     let i = 0;
//   //     this.comboboxes.forEach(combobox => {
//   //       const selection = this.selections[i];
//   //       const list = this.lists[i];

//   //       //the lines below do not always work: the text in the edit control doesn't get displayed, some angular reason
//   //       combobox.selectedValue = list[selection];
//   //       combobox.editText = list[selection];

//   //       //setting the text outside of angular here: always works
//   //       const input = document.getElementById(combobox.id + 'TextInput') as HTMLInputElement;
//   //       if (input) {
//   //         input.value = list[selection];
//   //       }

//   //       //TODO: maybe change this.selections to values instead of indexes
//   //       //example: if we have a unit that is not defined
//   //       //combobox.editText = list[selection];

//   //       ++i;
//   //     });
//   //   }

//     //set focus here so the Escape key works for closing the dialog without needing to click on the dialog first
//     // setTimeout(() => {
//     //   const elem = document.getElementById('chooseBoxCancel');
//     //   if (elem) {
//     //     elem.focus();
//     //   }
//     // }, 200);
//   // }

//   // ngAfterViewChecked() {
//     // this.initializeSelections();
//     // this.focusHelper.setFocus();
//   // }

//   ngAfterViewInit() {
//     this.focusHelper.requestFocusAndSelectOnId('chooseBoxCancel');
//   }

//   initialize(data: ChooseBoxData, newLists: boolean) {
//     this.item = data.item;
//     this.fieldName = data.fieldName;
//     this.title = data.title;

//     if (newLists) {
//       //these lists can be filtered by search text
//       this.lists = data.lists;

//       this.unfilteredlists = [];
//       if (data.lists) {
//         //clone to save copy of unfiltered lists
//         this.lists.forEach(list => {
//           this.unfilteredlists.push(list.slice(0));
//         });
//       }

//       this.data = data.data;
//     } else {
//       //no new lists, restore from unfiltered lists
//       this.lists = [];
//       for (let i = 0; i < data.lists.length; i++) {
//         this.lists.push(this.unfilteredlists[i].slice());
//       }
//     }

//     this.listNames = data.listNames;
//     this.placeholders = data.placeholders;
//     this.selections = data.selections;
//     this.selectedValue = [];
//     this.selections.forEach((selctedValue,index) => {
//       this.selectedValue.push(this.lists[index][selctedValue]);
//     });


//     // have to use setTimeout here because the combobx controls haven't been created yet
//     // setTimeout(() => {
//     //   // this.initializeSelections();
//     // }, 1);
//   }

//   getChooseBoxData() {
//     const chooseBoxData = new ChooseBoxData();
//     chooseBoxData.item = this.item;
//     chooseBoxData.fieldName = this.fieldName;
//     chooseBoxData.title = this.title;
//     chooseBoxData.lists = this.lists;
//     chooseBoxData.data = this.data;
//     chooseBoxData.listNames = this.listNames;
//     chooseBoxData.placeholders = this.placeholders;
//     chooseBoxData.selections = this.selections;
//     return chooseBoxData;
//   }

//   choiceSelected(list: number, text: string) {
//     if (!this.selections) this.selections = [];

//     //bs-combo-box notifies us of the text of the selected choice, instead of the index of it
//     //so we find the index here
//     const index = this.unfilteredlists[list].indexOf(text);
//     if (index >= 0) this.selections[list] = index;
//     else this.selections[list] = undefined;

//     const selected = new ChoiceSelected();
//     selected.list = list;
//     selected.index = index;

//     if (this.chooseBoxSelection) {
//       const cbd = this.getChooseBoxData();
//       this.chooseBoxSelection(selected, cbd);
//       const gotNewLists = this.lists.length > 1;
//       this.initialize(cbd, gotNewLists);
//     }
//   }

//   editTextChanged(list: number, text: string) {
//     //it is so silly that we have to do this
//     let combobox: BsComboBoxComponent;
//     const combos = this.comboboxes.toArray();
//     if (combos && combos.length > list) {
//       //clear the selection, or it will pop back later
//       combobox = combos[list];
//       combobox._selectedItem = undefined;
//       combobox.selectedValue = undefined;
//     }

//     if (text) {
//       //filter the list
//       const t = FieldUtils.toLocaleLowerCase(text);
//       let ix = 0;
//       const filteredlist = this.unfilteredlists[list].filter(c => {
//         const choice = FieldUtils.toLocaleLowerCase(c);
//         const include = (ix === 0 && this.dontFilterFirstChoice) || choice.includes(t);
//         ++ix;
//         return include;
//       });
//       this.lists[list] = filteredlist;
//     } else {
//       //restore the unfiltered list
//       this.lists[list] = this.unfilteredlists[list].slice(0);
//     }
//     if (combobox) combobox.expand();
//   }

//   collapseComboBoxes() {
//     this.comboboxes.forEach(cb => {
//       cb.collapse();
//     });
//   }

//   dialogKeyUp(event: KeyboardEvent) {
//     switch (event.key) {
//       case 'Escape':
//         this.onCancel();
//         break;
//     }
//   }

//   onOk() {
//     this.selectedValue = [];
//     this.collapseComboBoxes();

//     if (this.chooseBoxAccept) {
//       this.chooseBoxAccept(this.getChooseBoxData());
//     }
//     // true for refresh
//     this.close.emit(true);
//   }

//   onCancel() {
//     this.selectedValue = [];
//     this.collapseComboBoxes();

//     this.close.emit(false);
//   }
// }
