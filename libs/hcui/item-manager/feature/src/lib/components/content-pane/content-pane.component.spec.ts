import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ContentPaneComponent } from './content-pane.component';

describe('ContentPaneComponent', () => {
  let component: ContentPaneComponent;
  let fixture: ComponentFixture<ContentPaneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports:[
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [ ContentPaneComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContentPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set emit a setHasNewElement event if setNewElement is true', fakeAsync(()=>{
    const spySetHasNewElement = spyOn(component.setHasNewElement, 'emit');
    component.hasNewElement = true;
    component.ngAfterViewChecked();
    fixture.detectChanges();
    tick(500);
    expect(spySetHasNewElement).toHaveBeenCalled();
  }));

  it('should scroll into view if has new element', fakeAsync(()=>{
    const dummyElement = <any> { scrollIntoView(){}};
    spyOn(document,'getElementById').and.returnValue(dummyElement);
    const y = spyOn(dummyElement, 'scrollIntoView');

    component.hasNewElement = true;
    component.ngAfterViewChecked();
    fixture.detectChanges();
    tick(500);
    expect(y).toHaveBeenCalled();
  }));


  it('should emit an onClickElement event if setActiveElement is called', ()=>{
    const spyOnClickElement = spyOn(component.onClickElement, 'emit');

    component.setActiveElement('myId');

    expect(spyOnClickElement).toHaveBeenCalled();

  })

  it('doubleClickElement() should emit onDoubleClickElement', () => {
    const onDoubleClickElementSpy = spyOn(component.onDoubleClickElement, 'emit');
    component.doubleClickElement('test');

    expect(onDoubleClickElementSpy).toHaveBeenCalled();
  });

});
