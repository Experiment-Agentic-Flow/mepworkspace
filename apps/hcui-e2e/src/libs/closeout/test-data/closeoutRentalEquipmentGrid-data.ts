export const rentalEquipmentData = {
    "input" : {
        "USData" : [[],[]] = [['Test Description','7','30','Days','15.99','8.99','5.50','7.77'],
                              ['Aerial Lift - JLG', '2', '2', 'Monthly', '1500.00', '6.00', '12.00', '10.00'],
                              ['Weld Machine', '2', '3', 'Monthly', '450.00', '6.00', '12.00', '10.00'],
                              ['Aerial Lift - JLG', '7', '30', 'Hourly', '15.99', '9.00', '5.50', '7.77']],
        "UKData" : [[],[]] = [['Test Description','7','30','Days','15.99','5.50'],
                              ['Aerial Lift - JLG', '2', '2', 'Monthly', '1500.00', '10.00'],
                              ['Weld Machine', '2', '3', 'Monthly', '450.00', '10.00'],
                              ['Aerial Lift - JLG', '7', '30', 'Hourly', '15.99','7.77']],
    },
    "validation" : {
        "USData" : [] = ['Test Description','7','30', 'Days','15.99','3,357.90','8.99','5.50','7.77','4,161.07'],
        "UKData" : [] = ['Test Description','7','30','Days','15.99','3,357.90','5.50','3,542.58']
    },
}