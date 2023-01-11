import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { BannerComponent } from './banner.component';

describe(BannerComponent.name, () => {
    let component: BannerComponent;
    let fixture: ComponentFixture<BannerComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [],
            declarations: [BannerComponent],
            providers: []
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(BannerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should work', () => {
        expect(component).toBeDefined();
        expect(component.bannerService).toBeDefined();
        expect(component.bannerService.caller).toBeUndefined();

        component.bannerService.showMessage('caller', 'message', 'text');
        fixture.detectChanges();
        expect(component.bannerService.caller).toBeDefined();

        const helper = new TestHelper(fixture.debugElement);
        let elem = helper.getById("banner-msg");
        expect(elem.innerText).toBe(component.bannerService.message);
        elem = helper.getById("banner-btn");
        expect(elem.innerText).toBe(component.bannerService.buttonText);

        component.bannerService.readMessage();
        fixture.detectChanges();
        expect(component.bannerService.caller).toBeUndefined();
    })
});