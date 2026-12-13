# bunker-library Specification

## Purpose

Defines the catalogue of bunker types a layout can place, so the editor, the API and later the 3D view agree on what each bunker is and how big it is.

## Requirements

### Requirement: Standard bunkers are available without an account

The system SHALL ship a library of standard bunker types, each with a generic name, a category, and a footprint with a height in metres. Standard bunkers SHALL be owned by `std`.

#### Scenario: Every standard bunker is valid
- **WHEN** the standard library is loaded
- **THEN** every entry passes the bunker definition schema and its reference starts with `std/`

#### Scenario: Standard references are unique
- **WHEN** the standard library is loaded
- **THEN** no two entries share a reference

#### Scenario: The common speedball shapes are present
- **WHEN** the standard library is loaded
- **THEN** it contains a dorito, small dorito, snake, can, pillar, cake, tall cake, temple, Mayan temple, giant brick, mini brick, giant wing, mini wing, mini W and plus

#### Scenario: Sizes match the maintainer's models
- **WHEN** a standard bunker's footprint is measured
- **THEN** its width, length and height match the maintainer's 3D model of that bunker to within 0.01 ft

### Requirement: A placed bunker refers to a library entry by reference

A layout SHALL refer to a bunker type by its versioned reference, and the system SHALL resolve that reference to the bunker's definition.

#### Scenario: Known reference resolves
- **WHEN** the reference `std/dorito@1` is looked up
- **THEN** the dorito's definition is returned

#### Scenario: Unknown reference is reported
- **WHEN** a reference that is not in the library is looked up
- **THEN** no definition is returned, and the editor draws that bunker as a labelled placeholder instead of failing
