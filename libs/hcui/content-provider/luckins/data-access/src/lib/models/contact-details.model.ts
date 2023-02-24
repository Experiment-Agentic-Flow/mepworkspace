export interface ContactDetailsViewModel {
  contactClass: ContactClass;
  contactClassSpecified: boolean;
  contactType: ContactType;
  contactTypeSpecified: boolean;
  value: string;
}

enum ContactClass {
  CONTACTCLASS_UNKNOWN,
  CONTACTCLASS_PHONENO,
  CONTACTCLASS_EMAIL,
  CONTACTCLASS_WEBADDRESS,
}

enum ContactType {
  CONTACTTYPE_UNKNOWN,
  CONTACTTYPE_GENERAL,
  CONTACTTYPE_SALES,
  CONTACTTYPE_TECHNICALSUPPORT,
}
