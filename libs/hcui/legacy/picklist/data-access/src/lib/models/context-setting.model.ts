export enum ContextSetting {
  Seed, //published: not; this is the dirty copy of seed prior to publishing
  Tenant, //published: not; this is the dirty copy of tenant prior to publishing
  Estimate, // estimate
  Seed_Publish, // published version of seed NUD
  Tenant_Publish, // published version of tenant NUD
}
