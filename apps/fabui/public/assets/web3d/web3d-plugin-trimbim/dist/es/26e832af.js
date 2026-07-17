import { P as t } from './dbe2b255.js';
const e = 2,
  s = 4,
  r = 4,
  i = 4;
let n = class t {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsPropertySet(e, s) {
    return (s || new t()).__init(e.readInt32(e.position()) + e.position(), e);
  }
  static getSizePrefixedRootAsPropertySet(e, s) {
    return (e.setPosition(e.position() + 4), (s || new t()).__init(e.readInt32(e.position()) + e.position(), e));
  }
  definition() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readUint32(this.bb_pos + t) : 0;
  }
  mutate_definition(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
  }
  values(t) {
    const e = this.bb.__offset(this.bb_pos, 6);
    return e ? this.bb.readUint32(this.bb.__vector(this.bb_pos + e) + 4 * t) : 0;
  }
  valuesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  valuesArray() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t
      ? new Uint32Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  entities(t) {
    const e = this.bb.__offset(this.bb_pos, 8);
    return e ? this.bb.readUint32(this.bb.__vector(this.bb_pos + e) + 4 * t) : 0;
  }
  entitiesLength() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  entitiesArray() {
    const t = this.bb.__offset(this.bb_pos, 8);
    return t
      ? new Uint32Array(
          this.bb.bytes().buffer,
          this.bb.bytes().byteOffset + this.bb.__vector(this.bb_pos + t),
          this.bb.__vector_len(this.bb_pos + t)
        )
      : null;
  }
  static startPropertySet(t) {
    t.startObject(3);
  }
  static addDefinition(t, e) {
    t.addFieldInt32(0, e, 0);
  }
  static addValues(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static createValuesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addInt32(e[s]);
    return t.endVector();
  }
  static startValuesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static addEntities(t, e) {
    t.addFieldOffset(2, e, 0);
  }
  static createEntitiesVector(t, e) {
    t.startVector(4, e.length, 4);
    for (let s = e.length - 1; s >= 0; s--) t.addInt32(e[s]);
    return t.endVector();
  }
  static startEntitiesVector(t, e) {
    t.startVector(4, e, 4);
  }
  static endPropertySet(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), t.requiredField(e, 8), e);
  }
  static createPropertySet(e, s, r, i) {
    return (t.startPropertySet(e), t.addDefinition(e, s), t.addValues(e, r), t.addEntities(e, i), t.endPropertySet(e));
  }
};
class o {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  name() {
    return this.bb.readUint32(this.bb_pos);
  }
  mutate_name(t) {
    return (this.bb.writeUint32(this.bb_pos + 0, t), !0);
  }
  type() {
    return this.bb.readInt8(this.bb_pos + 4);
  }
  mutate_type(t) {
    return (this.bb.writeInt8(this.bb_pos + 4, t), !0);
  }
  static sizeOf() {
    return 8;
  }
  static createSinglePropertyDefinition(t, e, s) {
    return (t.prep(4, 8), t.pad(3), t.writeInt8(s), t.writeInt32(e), t.offset());
  }
}
class a {
  bb = null;
  bb_pos = 0;
  __init(t, e) {
    return ((this.bb_pos = t), (this.bb = e), this);
  }
  static getRootAsPropertySetDefinition(t, e) {
    return (e || new a()).__init(t.readInt32(t.position()) + t.position(), t);
  }
  static getSizePrefixedRootAsPropertySetDefinition(t, e) {
    return (t.setPosition(t.position() + 4), (e || new a()).__init(t.readInt32(t.position()) + t.position(), t));
  }
  name() {
    const t = this.bb.__offset(this.bb_pos, 4);
    return t ? this.bb.readUint32(this.bb_pos + t) : 0;
  }
  mutate_name(t) {
    const e = this.bb.__offset(this.bb_pos, 4);
    return 0 !== e && (this.bb.writeUint32(this.bb_pos + e, t), !0);
  }
  properties(t, e) {
    const s = this.bb.__offset(this.bb_pos, 6);
    return s ? (e || new o()).__init(this.bb.__vector(this.bb_pos + s) + 8 * t, this.bb) : null;
  }
  propertiesLength() {
    const t = this.bb.__offset(this.bb_pos, 6);
    return t ? this.bb.__vector_len(this.bb_pos + t) : 0;
  }
  static startPropertySetDefinition(t) {
    t.startObject(2);
  }
  static addName(t, e) {
    t.addFieldInt32(0, e, 0);
  }
  static addProperties(t, e) {
    t.addFieldOffset(1, e, 0);
  }
  static startPropertiesVector(t, e) {
    t.startVector(8, e, 4);
  }
  static endPropertySetDefinition(t) {
    const e = t.endObject();
    return (t.requiredField(e, 6), e);
  }
  static createPropertySetDefinition(t, e, s) {
    return (a.startPropertySetDefinition(t), a.addName(t, e), a.addProperties(t, s), a.endPropertySetDefinition(t));
  }
}
function b(t, e) {
  for (let s = t.length - 1; s >= 0; --s) e(t[s], s);
}
async function p(t) {
  return new Promise((e, s) => {
    const r = new XMLHttpRequest();
    (r.open('GET', t, !0),
      (r.withCredentials = !0),
      (r.responseType = 'arraybuffer'),
      (r.onload = () => {
        const t = r.response;
        if (t) {
          const s = new Uint8Array(t);
          e(s);
        } else s('Error loading file');
      }),
      r.send(null));
  });
}
class h {
  name;
  value;
  constructor(t, e) {
    ((this.name = t), (this.value = e));
  }
}
class _ {
  propertySetNames = [];
  propertyNames = [];
  stringValuesCount = 0;
  propertySets = [];
  constructor() {
    ((this.propertySetNames = []), (this.propertyNames = []), (this.stringValuesCount = 0));
  }
  addPropertySet(t) {
    ((t.stringValuesIndex = this.stringValuesCount),
      this.propertySetNames.push(t.name),
      t.properties.forEach((t) => {
        this.propertyNames.includes(t.name) || this.propertyNames.push(t.name);
      }),
      (this.stringValuesCount += t.properties.length),
      this.propertySets.push(t));
  }
  generatePropertySetBindings(t) {
    return this.propertySets.map((e) => e.generatePropertySetBindings(this, t));
  }
  generatePropertySetNames(t) {
    return this.propertySetNames.map((e) => t.createString(e));
  }
  generatePropertyNames(t) {
    return this.propertyNames.map((e) => t.createString(e));
  }
  generateDefinitions(t) {
    return this.propertySets.map((e) => e.generateDefinition(this, t));
  }
  generateStringValues(t) {
    return (
      this.propertySets.flatMap((t) => t.properties.map((t) => t.value)),
      this.propertySets.flatMap((e) => e.properties.map((e) => t.createString(e.value)))
    );
  }
}
class c {
  name;
  properties;
  entities;
  stringValuesIndex;
  constructor(t, e = [], s = []) {
    ((this.name = t), (this.properties = e.map((t) => new h(t.name, t.value))), (this.entities = s));
  }
  generatePropertySetBindings(t, e) {
    const s = n.createValuesVector(
        e,
        this.properties.map((t, e) => this.stringValuesIndex + e)
      ),
      r = n.createEntitiesVector(e, this.entities);
    return (
      n.startPropertySet(e),
      n.addDefinition(e, t.propertySetNames.indexOf(this.name)),
      n.addValues(e, s),
      n.addEntities(e, r),
      n.endPropertySet(e)
    );
  }
  generateDefinition(e, s) {
    (a.startPropertiesVector(s, this.properties.length),
      b(this.properties, (r) => {
        o.createSinglePropertyDefinition(s, e.propertyNames.indexOf(r.name), t.StringValue);
      }));
    const r = s.endVector();
    return (
      a.startPropertySetDefinition(s),
      a.addName(s, e.propertySetNames.indexOf(this.name)),
      a.addProperties(s, r),
      a.endPropertySetDefinition(s)
    );
  }
}
export { r as F, n as P, s as S, e as a, i as b, a as c, _ as d, h as e, b as f, c as g, p as l };
//# sourceMappingURL=26e832af.js.map
