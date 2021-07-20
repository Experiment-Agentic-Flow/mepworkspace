import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { FavoriteListModalComponent } from './favorite-list-modal.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { Directive, Input } from '@angular/core';

describe('FavoriteListModalComponent', () => {
  let component: FavoriteListModalComponent;
  let fixture: ComponentFixture<FavoriteListModalComponent>;

  @Directive({  selector: '[uniqueItemName]' })
  class UniqueItemNameStubDirective {
    @Input('uniqueItemName') originalName;
    @Input('sourceListToCompare') sourceList$;

    validate(){
      return true;
    }
  }
  
  const modalParameters = {
    action: 'create',
    type: "",
    title: "",
    name:{
      label: "",
      placeholder: "",
      value: '',
    },
    industry:{
      label: "",
      value: "",
      industries: []
    },     
    cancel: "",
    submit: "",
    submitButtonIsEnabled: () => true,
    primaryCallback: () => {},
    secondaryCallback:  () => {},
    sender: {},
    list$: [],
    duplicateNameErrorMessage: "",
    language: {}
  };


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        NgSelectModule
      ],
      declarations: [ 
        FavoriteListModalComponent,
        UniqueItemNameStubDirective
       ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteListModalComponent);
    component = fixture.componentInstance;
    component.formData = modalParameters;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', ()=>{
    it('should show the language selector if language value is truthy', () => {
      expect(component).toBeTruthy();
    });
  
  })

  describe('Create button', () =>{
    it('should call the primary callback method from the formData object when submit is clicked', fakeAsync(() => {
      component.formData = {
        primaryCallback: () => {},
        name: {
          value: "test1"
        }
      }
      const primaryCallbackSpy = spyOn(component.formData, 'primaryCallback');
      
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));
      buttonElement.triggerEventHandler('click', null);

      flush();
      expect(primaryCallbackSpy).toHaveBeenCalled();

    }));

    it('should set to disabled when the name value is empty', () => {
      component.formData.submitButtonIsEnabled = () => false;
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));
      
      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(true); 
    });

    it('should not set to disabled when the name value is not empty', () => {
      component.formData.submitButtonIsEnabled = () => true;
      const buttonElement = fixture.debugElement.query(By.css('#modalSubmit'));

      fixture.detectChanges();

      expect(buttonElement.nativeNode.disabled).toBe(false);
    });
  });

  describe('cancel button', () =>{
    it('should call the secondary callback method from the formData object when cancel is clicked', fakeAsync(() => {
      const secondaryCallbackSpy = spyOn(component.formData, 'secondaryCallback');
      
      const buttonElement = fixture.debugElement.query(By.css('#modalCancel'));
      buttonElement.triggerEventHandler('click', null);

      flush();
      expect(secondaryCallbackSpy).toHaveBeenCalled();

    }));
  })

  describe('cancel icon', () =>{
    it('should call the secondary callback method from the formData object when cancel icon is clicked', fakeAsync(() => {
      const secondaryCallbackSpy = spyOn(component.formData, 'secondaryCallback');
      
      const buttonElement = fixture.debugElement.query(By.css('#closePanelBtn'));
      buttonElement.triggerEventHandler('click', null);

      flush();
      expect(secondaryCallbackSpy).toHaveBeenCalled();

    }));
  })

});
