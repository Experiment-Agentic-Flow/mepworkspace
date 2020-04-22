import { async, TestBed } from '@angular/core/testing';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { ItemListComponent } from '@hcworkspace/share';
import { Component, Input, Output, EventEmitter } from '@angular/core';

// @Component({
//   selector: 'mep-item-list',
//   template: ``
// })
// export class ItemListStubComponent {
//   @Input() listStyle: string = 'card' || 'tile';
//   @Input() iconClass: string; // any trimble icon suffix i.e ticons-folder = folder
//   @Input() items: any[];
//   @Input() selectedItem: any;
//   @Input() title: string;
//   @Input() displayName: string;
//   @Output() selectedItemChanged = new EventEmitter();
// }
describe('TakeoffListsComponent', () => {
 
  beforeEach(async(() => {
    const itemManagerFacade = {
      loadTakeoffLists: jasmine.createSpy('loadTakeoffLists'),
      setSelectedArea: jasmine.createSpy(),
      takeoffLists$: of()
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      translate(item) { return item},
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
        DxPopupModule, 
        FormsModule,
        TranslocoTestingModule
      ],
      declarations: [ 
        TakeoffListsComponent, 
        ItemManagerModalComponent,
        MockComponent(ItemListComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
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

  describe('Modal Submit Button', () => {

    it('should be disabled if there is no input or only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled(null);
      var test2 = component.submitButtonIsEnabled("");
      var test3 = component.submitButtonIsEnabled("  ");

      expect(test1).toEqual(false);
      expect(test2).toEqual(false);
      expect(test3).toEqual(false);
    });

    it('should be enabled when there is input and not only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      var test1 = component.submitButtonIsEnabled("____");
      var test2 = component.submitButtonIsEnabled(" name trim front");
      var test3 = component.submitButtonIsEnabled("name trim end     ");

      expect(test1).toEqual(true);
      expect(test2).toEqual(true);
      expect(test3).toEqual(true);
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

  it('should display a title for the take off lists', async () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);
    expect(listComponent.title).toBeDefined();
  });

  it('should display the take off lists as a card view', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);
    expect(listComponent.listStyle).toEqual('card');
  });

  it('should provide a list of takeoff lists', async () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$ = of([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);

    expect(listComponent.items).toEqual([{ id: '1', name: 'list a'}]);
  });

  it('should display the name of takeoff list items', async () => {
    const facadeStub = TestBed.get(ItemManagerFacade);
    facadeStub.takeoffLists$ = of([{ id: '1', name: 'list a'}]);

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(ItemListComponent)).injector.get(ItemListComponent);

    expect(listComponent.displayName).toEqual('name');
  });

  it('should request to load takeoff lists', () => {
    const facadeStub :ItemManagerFacade = TestBed.get(ItemManagerFacade);
    facadeStub.loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    expect(facadeStub.loadTakeoffLists).toHaveBeenCalled();
  });

  it('should set the currently active area to be Takeoff Lists', () => {
    const itemManagerFacade = TestBed.get(ItemManagerFacade);
    
    
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    const component = fixture.componentInstance;
    expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith(ActiveArea.TakeoffLists);
  });
});
