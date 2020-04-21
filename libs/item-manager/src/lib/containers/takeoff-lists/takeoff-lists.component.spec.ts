import { async, TestBed } from '@angular/core/testing';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { ItemManagerModalComponent } from '../../components/itemmanagermodal/itemmanagermodal.component';
import { of } from 'rxjs';


describe('TakeoffListsComponent', () => {

  beforeEach(async(() => {
    const itemManagerFacade = {
      setSelectedArea: jasmine.createSpy()
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      translate(item){ return item},
      getActiveLang() { return "" },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule, 
        DxPopupModule, 
        FormsModule ],
      declarations: [ 
        TakeoffListsComponent, 
        ItemManagerModalComponent ],
      providers: [ 
        { provide: ItemManagerFacade, useValue: itemManagerFacade } ,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
 
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('submitButtonIsEnabled', () => {

    it('should return false if input is null or only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled(null);
      var test2 = component.submitButtonIsEnabled("");
      var test3 = component.submitButtonIsEnabled("            ");

      expect(test1).toEqual(false);
      expect(test2).toEqual(false);
      expect(test3).toEqual(false);
    });

    it('should return true if input is not null or not only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled("null");
      var test2 = component.submitButtonIsEnabled("____");
      var test3 = component.submitButtonIsEnabled(" name trim front");
      var test4 = component.submitButtonIsEnabled("name trim end     ");

      expect(test1).toEqual(true);
      expect(test2).toEqual(true);
      expect(test3).toEqual(true);
      expect(test4).toEqual(true);
    });
  });

  describe('addItem', () => {

    it('should set the modal parameters', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
          
      component.addItem('');

      expect(component.modalParameters.action).toEqual("create");
      expect(component.modalParameters.type).toEqual("");
      expect(component.modalParameters.title).toEqual("itemManager.createTakeoffList"); 
      expect(component.modalParameters.label).toEqual("itemManager.takeoffListName"); 
      expect(component.modalParameters.placeholder).toEqual("itemManager.takeoffListName");   
      expect(component.modalParameters.cancel).toEqual("cancel");
      expect(component.modalParameters.submit).toEqual("itemManager.createTakeoffList");
      expect(component.modalParameters.sender).toEqual(component);
       
    });
   
  });
 
  describe('modalCallback', () => {
    it('should call the modal instance hide method', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide(){}
        }
      }
      
      component.modal.instance.hide = jasmine.createSpy('hide');

      component.modalCallback({});

      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });

  describe('modalHide', () => {
    it('should call the modal instance hide method', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide(){}
        }
      }
      
      component.modal.instance.hide = jasmine.createSpy('hide');

      component.modalHide({});

      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });


  describe('onModalHidden', () => {
    it('should null the modalParameters.input', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.modalParameters = {
        input: "NOT NULL"
      }

      expect(component.modalParameters.input).not.toBeNull();
      component.onModalHidden({});
      expect(component.modalParameters.input).toBeNull();
    });
  });

});
