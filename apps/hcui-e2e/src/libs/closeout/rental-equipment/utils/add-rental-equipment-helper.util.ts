import { browser } from "protractor";
import { CloseoutRentalEquipmentPage } from "../pages/closeout-rental-equipment.page";

export async function addRentalEquipment(rentalEquipmentData: any) {
    const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.Description,
                rentalEquipmentData.Quantity,
                rentalEquipmentData.Duration,
                rentalEquipmentData.RateType,
                rentalEquipmentData.Rate,
                rentalEquipmentData.Markup);
            break;
        case 'US':
            await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.Description,
                rentalEquipmentData.Quantity,
                rentalEquipmentData.Duration,
                rentalEquipmentData.RateType,
                rentalEquipmentData.Rate,
                rentalEquipmentData.Tax,
                rentalEquipmentData.Overhead,
                rentalEquipmentData.Markup);
            break;
    }
}
