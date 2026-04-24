# Requirement Brief: HON-36777

---
issueKey: HON-36777
issueType: Story
isEpic: false
isSpike: false
summary: "[Drawings] Add prefix/suffix when auto renaming drawings"
priority: Undecided
status: To Do
---

## Problem Statement

LiveCount and Estimation MEP users need the ability to add prefixes and/or suffixes when using the auto drawing naming functionality to better manage original drawing sets and future drawing versions with the same number/name when adding drawings to their projects.

## User Story

**As a** LiveCount and Estimation MEP user  
**I want to** add a prefix and/or suffix when using the auto drawing naming functionality  
**So that** I can better manage the original drawing set and future drawing versions (with the same number/name) when adding drawings

## Functional Requirements

1. **Conditional Field Display**: When the "Automatically rename drawing(s)" checkbox is enabled during the add drawings process, display Prefix and Suffix input fields in the UI
   - These fields must only appear when auto-rename is enabled
   - Both fields are optional (users can provide neither, one, or both)

2. **Live Preview**: When users enter values in the Prefix and/or Suffix fields, display a real-time preview showing how the drawing name will appear
   - The prefix and suffix in the preview must be displayed in **bold** formatting
   - The preview must include static text "0.00 -" and "[drawing name]" as context
   - Preview format: `[Prefix in bold]0.00 - [drawing name][Suffix in bold]`

3. **Name Application**: Apply the prefix and/or suffix to the drawing **name** (not number) after the user clicks "Add Drawings" and the system recognizes drawing numbers/names
   - Whitespace handling: Any spaces at the beginning or end of prefix/suffix inputs must be preserved and included in the final drawing name (do not trim)

4. **Internationalization**: All UI text elements must be translated into the supported languages

## Non-Functional Requirements

1. **Performance**: Preview must update in real-time without noticeable lag (< 100ms latency)
2. **Accessibility**: Input fields and preview must be accessible via keyboard navigation and screen readers
3. **Localization**: Support for en-US, en-GB, French, and Dutch language variants

## Acceptance Criteria

- [ ] When adding drawings with "Automatically rename drawing(s)" enabled, Prefix and Suffix fields are visible
- [ ] When "Automatically rename drawing(s)" is disabled, Prefix and Suffix fields are hidden
- [ ] Both Prefix and Suffix fields are optional (validation allows empty values)
- [ ] Entering text in Prefix or Suffix fields displays a live preview with bold formatting for the entered values
- [ ] The preview displays static text "0.00 -" and "[drawing name]" correctly
- [ ] After clicking "Add Drawings", the prefix/suffix are correctly added to the drawing name
- [ ] Leading and trailing spaces in prefix/suffix inputs are preserved in the final drawing name
- [ ] All text strings are translated correctly for: en-US, en-GB, fr (Préfixe/Suffixe/nom du dessin), nl (Voorvoegsel/Achtervoegsel/tekeningnaam)
- [ ] UI elements are keyboard accessible and screen reader compatible
- [ ] Preview updates with minimal latency (< 100ms)

## Translation Table

| Key | en-US | en-GB | fr | nl |
|-----|-------|-------|----|----|
| Prefix | Prefix | Prefix | Préfixe | Voorvoegsel |
| Suffix | Suffix | Suffix | Suffixe | Achtervoegsel |
| drawing name | drawing name | drawing name | nom du dessin | tekeningnaam |

## Scope

### In Scope
- UI changes to add Prefix/Suffix fields to the "Add Drawings" dialog
- Real-time preview functionality with bold formatting
- Backend logic to apply prefix/suffix to drawing names
- Whitespace preservation in user inputs
- Translation support for 4 languages (en-US, en-GB, fr, nl)

### Out of Scope
- Changing the drawing **number** (only the name is modified)
- Validation rules for prefix/suffix content (accept any string)
- Bulk editing of existing drawing names (only applies to new drawings being added)
- Prefix/suffix templates or saved presets
- Modifications to the drawing recognition algorithm

## Design References

- **Figma Design**: [LiveCount Design File](https://www.figma.com/design/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=25481-383302&t=gO46OKsklq608VRl-11)
- **Interactive Prototype**: [Figma Prototype](https://www.figma.com/proto/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=13998-159468&p=f&viewport=389%2C479%2C0.26&t=gO46OKsklq608VRl-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=25510%3A218694)
- **Demo Recording**: [Google Drive Video](https://drive.google.com/file/d/1F93-3JlpWs1hEoe6JNlzfcQUTpJvfokJ/view?usp=drive_link)

## Open Questions

1. **Validation**: Are there any characters that should be prohibited in prefix/suffix inputs (e.g., special characters, line breaks)?
2. **Length Limits**: What is the maximum allowed length for prefix and suffix inputs?
3. **Drawing Name Limits**: After applying prefix/suffix, what is the maximum total length for the resulting drawing name? What happens if this limit is exceeded?
4. **Error Handling**: How should the system behave if the drawing name with prefix/suffix exceeds database field limits?
5. **Preview Edge Cases**: How should the preview display when:
   - Only prefix is provided?
   - Only suffix is provided?
   - Neither is provided?
6. **Bold Formatting**: Is the bold formatting in the preview purely visual, or does it need to be applied to the stored drawing name?
7. **Grooming Notes**: The description includes a "Grooming notes" section with only ".." - were there notes that need to be captured?
8. **Attachments**: The description references images (!screenshot-2.png|thumbnail! and !screenshot-3.png|thumbnail!) - are these available for review to clarify UI layout expectations?

## Implementation Impact

### Affected Applications
- **LiveCount** (Primary)
- **Estimation MEP** (Primary)

### Likely Affected Components
- Drawing management UI (add drawings dialog)
- Drawing naming/import service
- Internationalization/localization service
- Drawing name validation/storage layer

### Personas
- **Primary**: LiveCount users, Estimation MEP users
- **Secondary**: Project managers who need to distinguish between drawing versions

---

**Document Metadata**
- Generated: 2026-04-24
- Jira Ticket: [HON-36777](https://jira.trimble.tools/browse/HON-36777)
- Status: To Do
- Reporter: (Not specified in available data)
- Assignee: (Unassigned)
