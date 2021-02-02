// import { scopeLoader } from './transloco.scope';

// describe('Topaz Content Provider transloco scope', () => {
//   beforeEach(() => {
//     HcuiContentProvidersFeatureModule.overrideTranslations({});
//   })

//   describe('Each Language Translation strings', () => {
//     it('Should check translation strings for US', async () => {
//       const result = await scopeLoader['en-US']();
//       expect(result).toEqual(jasmine.objectContaining({
//         "providerName": "Trade Service",
//         "catalogueNumber": "Catalog Number",
//         "description": "Item Description",
//         "size": "Size",
//         "itemType": "Item Type",
//         "manufacturer": "Manufacturer",
//         "priceLaborUnit": "Price / Labor Unit",
//         "price": "Price",
//         "laborHours": "Labor (Hours)"
//       }));
//     })

//     it('Should check translation strings for UK', async () => {
//       const result = await scopeLoader['en-GB']();
//       expect(result).toEqual(jasmine.objectContaining({
//         "providerName": "Trade Service",
//         "catalogueNumber": "Catalogue Number",
//         "description": "Item Description",
//         "size": "Size",
//         "itemType": "Item Type",
//         "manufacturer": "Manufacturer",
//         "priceLaborUnit": "Price / Labour Unit",
//         "price": "Price",
//         "laborHours": "Labour (Hours)"
//       }));
//     })

//     it('Should check translation strings for Swiss German', async () => {
//       const result = await scopeLoader['de']();
//       expect(result).toEqual(jasmine.objectContaining({
//         "providerName": "Trade Service",
//         "catalogueNumber": "Katalognummer",
//         "description": "Artikel Bezeichnung",
//         "size": "Abmessung",
//         "itemType": "Elementtyp",
//         "manufacturer": "Hersteller",
//         "priceLaborUnit": "Preis / Arbeit pro",
//         "price": "Preis",
//         "laborHours": "Arbeit (Std)"
//       }));
//     })

//     it('Should check translation strings for Swiss French', async () => {
//       const result = await scopeLoader['fr']();
//       expect(result).toEqual(jasmine.objectContaining({
//         "providerName": "Trade Service",
//         "catalogueNumber": "Référence catalogue",
//         "description": "Description de l'article",
//         "size": "Taille",
//         "itemType": "Type d'article",
//         "manufacturer": "Fabricant",
//         "priceLaborUnit": "Prix / Main d'œuvre par",
//         "price": "Prix",
//         "laborHours": "Main d'oeuvre (Heures)"
//       }));
//     })
//   })

//   describe('Translation Override', () => {
//     it('Should override value for US translation', async () => {
//       SharedContentProvidersTopazFeatureModule.overrideTranslations({
//         'en-US': {
//           catalogueNumber: "Catelogue Number Spec"
//         }
//       });

//       expect(scopeLoader).toEqual(
//         jasmine.objectContaining({
//           'en-US': jasmine.anything(),
//           'en-GB': jasmine.anything(),
//           de: jasmine.anything(),
//           fr: jasmine.anything()
//         })
//       );

//       const result = await scopeLoader['en-US']();
//       expect(result.catalogueNumber).toEqual('Catelogue Number Spec');
//     });

//     it('Should not override value for UK translation', async () => {
//       SharedContentProvidersTopazFeatureModule.overrideTranslations({
//         'en-US': {
//           catalogueNumber: "Catelogue Number Spec"
//         }
//       });

//       expect(scopeLoader).toEqual(
//         jasmine.objectContaining({
//           'en-US': jasmine.anything(),
//           'en-GB': jasmine.anything(),
//           de: jasmine.anything(),
//           fr: jasmine.anything()
//         })
//       );

//       const result = await scopeLoader['en-GB']();
//       expect(result.catalogueNumber).not.toEqual('Catelogue Number Spec');
//     });
//   });
// });
