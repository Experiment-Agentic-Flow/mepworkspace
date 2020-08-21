import { browser } from "protractor";
import { CloseoutPage } from "../../pages/closeout.page";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";

export async function addRentalEquipment() {
    const closeoutPage = new CloseoutPage();
    const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutPage.clickRentalEquipmentTab();
            await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData3.Description,
                rentalEquipmentData.UKData3.Quantity,
                rentalEquipmentData.UKData3.Duration,
                rentalEquipmentData.UKData3.RateType,
                rentalEquipmentData.UKData3.Rate,
                rentalEquipmentData.UKData3.Markup);
            break;
        case 'US':
            await closeoutPage.clickRentalEquipmentTab();
            await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData3.Description,
                rentalEquipmentData.USData3.Quantity,
                rentalEquipmentData.USData3.Duration,
                rentalEquipmentData.USData3.RateType,
                rentalEquipmentData.USData3.Rate,
                rentalEquipmentData.USData3.Tax,
                rentalEquipmentData.USData3.Overhead,
                rentalEquipmentData.USData3.Markup);
            break;
    }
}