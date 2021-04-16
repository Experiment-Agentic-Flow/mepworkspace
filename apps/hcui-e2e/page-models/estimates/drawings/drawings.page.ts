import { browser, by, element } from "protractor";
import { EventHandler } from "../../../common/handlers/event-handler";

export class DrawingPage {
    continueWithoutDrawingButton = element(by.id('btnNavigateTicksheet'));

    async clickContinueWithoutDrawingButton(): Promise<void> {
        await new EventHandler().Click(this.continueWithoutDrawingButton);
        await browser.sleep(2500);
    }
}