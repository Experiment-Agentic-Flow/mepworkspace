// See TitleBarDropdownComponent

// import { Component, Input, EventEmitter, Output, OnInit, OnDestroy } from '@angular/core';
// import { TranslocoService } from '@ngneat/transloco';
// import { Subject } from 'rxjs';
// import { Router } from '@angular/router';

// import { BaseDropdown } from '../bs-dropdown/base-dropdown/base-dropdown';

// @Component({
//   // tslint:disable-next-line: component-selector
//   selector: 'toolbar-dropdown',
//   templateUrl: './toolbar-dropdown.component.html',
//   styleUrls: [
//     './toolbar-dropdown.component.scss',
//     './../bs-dropdown/base-dropdown/base-dropdown.css',
//     './../bs-combobox/bs-combobox.component.css'
//   ]
// })
// export class ToolBarDropdownComponent extends BaseDropdown implements OnInit, OnDestroy {

//   @Output() focusout = new EventEmitter();
//   @Output() focus = new EventEmitter();
//   @Output() estimateSelected = new EventEmitter<string>();

//   @Input() isHeader = false;
//   @Input() estimate: any;
//   @Input() estimateDtos: Array<{id: string;  name: string;}> = [];

//   // Copied from combo-box
//   focused = false;

//   // May follow simple-text-input's
//   get borderBottom() {
//     return this.focused ? '2px solid #009AD9' : 'none';
//   }

//   private unsubscribe = new Subject<void>();

//   constructor(private translation: TranslocoService, public router: Router) {
//     super();
//   }

//   ngOnInit() {
//     if(this.isHeader){
//       this.iconClass = 'header-icon';
//     }
//   }

//   ngOnDestroy() {
//     this.unsubscribe.next();
//     this.unsubscribe.complete();
//   }

//   translate(key: string): string {
//     return this.translation.translate('estimates.viewManager.' + key);
//   }

//   onFocusOut(event: FocusEvent) {
//     if (
//       !event ||
//       event.relatedTarget === null ||
//       !document.getElementById(this.id).contains(event.relatedTarget as HTMLElement)
//     ) {
//       this.focused = false;
//       this.focusout.emit();
//       if(this.isHeader){
//         const dropdownList = document.getElementById(this.id+'List');
//         if (dropdownList.classList.contains('show')) dropdownList.classList.remove('show');
//       }
//     } else {
//       this.focused = true;
//       if (event) {
//         event.preventDefault();
//         event.stopPropagation();
//       }
//     }
//   }

//   onFocus() {
//     this.focused = true;
//     this.focus.emit();
//   }

//   restrictDropDownClose(event: MouseEvent) {
//     event.stopPropagation();
//   }

//   navToEst(id: string) {
//     if (id === this.estimate.id) return;
//     const url = this.router.url.replace(this.estimate.id, id);
//     // This works (but must w/ then)
//     this.router.navigate([url]).then(()=>this.estimateSelected.emit(id));
//     // But this doesn't load
//     //this.router.navigate([url]);
//     // and this is clunky
//     //this.router.navigate([this.router.url.replace('/' + this.estimateDetails.id, '')])
//     //.then(() => this.router.navigate([url]));
//   }

//   navigateToEstimate() {
//     this.router.navigate([`/projects/${this.estimate.projectId}/estimates`]);
//   }

//   toggleHeaderDropdown() {
//     const dropdownList = document.getElementById(this.id+'List');
//     dropdownList.classList.toggle('show');
//   }
// }
