import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContentPaneComponent } from './content-pane.component';

describe('ContentPaneComponent', () => {
  let component: ContentPaneComponent;
  let fixture: ComponentFixture<ContentPaneComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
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

  it('should emit an onClickElement event if setActiveElement is called', ()=>{
    const spyOnClickElement = spyOn(component.onClickElement, 'emit');

    component.setActiveElement('myId');

    expect(spyOnClickElement).toHaveBeenCalled();

  })

});
