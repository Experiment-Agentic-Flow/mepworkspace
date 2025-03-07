import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TemplateOptionsComponent } from "./template-options.component";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { MockModule } from "ng-mocks";
import { DxMenuModule } from "devextreme-angular";
import { ItemClickEvent } from "devextreme/ui/list";
import { TemplateOptions } from "@hcworkspace/livecount/models/model"; // Adjust the path as necessary

describe(TemplateOptionsComponent.name, () => {
  let component: TemplateOptionsComponent;
  let fixture: ComponentFixture<TemplateOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TemplateOptionsComponent
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxMenuModule),
      ],
      providers: [],
      schemas: [],
    }).compileComponents();

    fixture = TestBed.createComponent(TemplateOptionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit itemClick event when an item is clicked', () => {
    const spy = jest.spyOn(component.itemClick, 'emit');
    const event = { itemData: { id: 'ValidId' } } as ItemClickEvent;

    component.onItemClick(event);

    expect(spy).toHaveBeenCalledWith('ValidId');
  });

  it('should have disableSaveAs input property', () => {
    component.disableSaveAs = true;
    fixture.detectChanges();
    expect(component.disableSaveAs).toBe(true);
  });

  it('should have templateEdited input property', () => {
    component.templateEdited = true;
    fixture.detectChanges();
    expect(component.templateEdited).toBe(true);
  });

  it('should have options property set to TemplateOptions', () => {
    expect(component.options).toEqual(TemplateOptions);
  });
});
