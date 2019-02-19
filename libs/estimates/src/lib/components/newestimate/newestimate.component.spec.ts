// import { EstimatesFacade } from '@hcworkspace/persist';
// import { async, ComponentFixture, TestBed } from '@angular/core/testing';

// import { NewestimateComponent } from './newestimate.component';
// import { Component, Input } from '@angular/core';
// import { RouterTestingModule } from '@angular/router/testing';
// import { Store } from '@ngrx/store';
// import { of } from 'rxjs';
// import { DxButtonModule } from 'devextreme-angular';

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'dx-form', template: '' })
// class DxFormStubComponent {
//   @Input() formData;
//   @Input() showValidationSummary;
//   @Input() showColonAfterLabel;
// }

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'dxi-item', template: '' })
// class DxItemStubComponent {
//   @Input() visible;
//   @Input() label;
//   @Input() editorOptions;
//   @Input() buttonOptions;
// }

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'dxo-label', template: '' })
// class DxLabelStubComponent {
//   @Input() visible;
// }

// // tslint:disable-next-line:component-selector
// @Component({ selector: 'dxi-validation-rule', template: '' })
// class DxValidationRuleStubComponent {
//   @Input() validationCallback;
// }

// describe('NewestimateComponent', () => {
//   let component: NewestimateComponent;
//   let fixture: ComponentFixture<NewestimateComponent>;

//   beforeEach(async(() => {
//     const storeStub = {
//       select() { return of(); }
//     }
//     const estimateFacadeStub = {
//       allEstimates$: of([]),
//       createEstimate: () => {},
//       editEstimate: () => {}
//     };

//     TestBed.configureTestingModule({
//       imports: [RouterTestingModule, DxButtonModule],
//       declarations: [ NewestimateComponent, DxFormStubComponent, DxItemStubComponent, DxLabelStubComponent, DxValidationRuleStubComponent ],
//       providers: [
//         { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
//         { provide: Store, useFactory: () => storeStub }
//       ]
//     }).compileComponents();
//   }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(NewestimateComponent);
//     component = fixture.componentInstance;
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });

//   it('should validate CallBack EstimateId Not Taken', () => {
//     const e = {isValid: true};
//     expect(component.estimates$).toBeTruthy();
//     expect(e.isValid).toBeDefined();
//   });

//   it('should assign values to buttonOptionsCreate', () => {

//     expect(component.buttonOptionsCreate).toBeTruthy();
//     });

//   it('should create estimate on Form Submit', () => {

//     component.user = "test";
//     component.newEstimate = {
//       id: null,
//       name: "test",
//       isDeleted: false,
//       systemOfMeasurement: "test",
//       projectId: null,
//       estimateid: "test",
//       estimatorName: "test",
//       dueDate: null,
//       createdDate: null
//     };
//     component.estimateForm = <any>{ instance: { resetValues() {} } };

//     const estimateFacadeStub = TestBed.get(EstimatesFacade);
//     const newEstimateSpy = spyOn(estimateFacadeStub, 'createEstimate').and.callThrough();

//     component.onFormSubmit();

//     //expect(newEstimateSpy).toHaveBeenCalled();
//     //expect(component.saved.emit(true)).toHaveBeenCalled();
//     //expect(component.estimateForm.instance.resetValues()).toHaveBeenCalled();

//     component.newEstimate = {
//       id: "123",
//       name: "test",
//       isDeleted: false,
//       systemOfMeasurement: "test",
//       projectId: null,
//       estimateid: "test",
//       estimatorName: "test",
//       dueDate: null,
//       createdDate: null
//     };
//     component.user = "test";
//     const editstimateSpy = spyOn(estimateFacadeStub, 'editEstimate').and.callThrough();
//     component.onFormSubmit();

//     // expect(editstimateSpy).toHaveBeenCalled();
//     //expect(component.saved.emit(true)).toHaveBeenCalled();
//     //expect(component.estimateForm.instance.resetValues()).toHaveBeenCalled();
//     });
//  });
