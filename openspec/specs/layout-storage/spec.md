# layout-storage Specification

## Purpose

Defines how a layout is kept between visits and moved in and out of Breakline as a file, before accounts exist.

## Requirements

### Requirement: The current layout survives a reload

The editor SHALL keep the current layout in the browser after every change and restore it when the page is opened again in the same browser.

#### Scenario: Reload keeps the layout
- **WHEN** a person places bunkers and reloads the page
- **THEN** the same bunkers, field size and symmetry are shown

#### Scenario: First visit starts empty
- **WHEN** the editor opens with nothing saved in the browser
- **THEN** it shows an empty default field (150 x 120 ft, 10 ft grid, mirrored across the 50)

#### Scenario: Corrupt saved data does not break the editor
- **WHEN** the browser's saved layout fails validation
- **THEN** the editor starts with an empty default field and tells the person the saved layout could not be loaded

### Requirement: A person can start a new layout

The editor SHALL let a person clear the current layout and start again from the default field, after confirming.

#### Scenario: New layout after confirming
- **WHEN** a person chooses New layout and confirms
- **THEN** the field returns to the default size with no bunkers, and undo can bring the old layout back

### Requirement: Layouts export to a file

The editor SHALL download the current layout as a JSON file that matches the layout schema.

#### Scenario: Export downloads valid JSON
- **WHEN** a person chooses Export
- **THEN** a `.json` file downloads, and parsing it with the layout schema succeeds and gives the same layout

### Requirement: Layouts import from a file

The editor SHALL load a layout from a JSON file after validating it, and SHALL leave the current layout untouched when the file is invalid.

#### Scenario: Valid file replaces the layout
- **WHEN** a person imports a file that was exported by Breakline
- **THEN** the editor shows that layout, and undo returns to the previous one

#### Scenario: Invalid file is rejected with reasons
- **WHEN** a person imports a file that is not valid JSON or fails the layout schema
- **THEN** the current layout is unchanged and the editor lists what is wrong (for example "bunker c is off the field")

#### Scenario: File from a newer version is rejected
- **WHEN** a person imports a layout whose `schemaVersion` is higher than this version of Breakline supports
- **THEN** the current layout is unchanged and the editor says the file was made by a newer version
