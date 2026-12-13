# field-editor Specification

## Purpose

Defines how a person builds a layout in the 2D editor: placing, moving, rotating and removing bunkers on a gridded field, with twins kept in step, so that the result is a valid layout.

## Requirements

### Requirement: The editor shows the field to scale

The editor SHALL draw the field top-down to scale, with grid lines at the layout's grid size, the centre line (the 50) and both start box ends marked, and every placed bunker drawn with its footprint and rotation.

#### Scenario: Default field
- **WHEN** the editor opens on an empty default layout
- **THEN** it shows a 150 x 120 ft field with 15 x 12 grid squares and the 50 marked

#### Scenario: Placed bunkers are drawn to scale
- **WHEN** a layout contains a snake rotated 90 degrees
- **THEN** the snake is drawn at its position, at its footprint's true size relative to the grid, turned 90 degrees

### Requirement: A person can place a bunker from the library

The editor SHALL offer the standard library as a palette, and SHALL place a bunker of the chosen type where the person drops it, snapped.

#### Scenario: Drop a bunker on the field
- **WHEN** a person drags a dorito from the palette onto the field
- **THEN** a dorito is added at the snapped drop point with rotation 0, and it becomes the selected bunker

#### Scenario: Add a bunker without a mouse
- **WHEN** a person activates a palette entry with the keyboard
- **THEN** that bunker (and its twin) is added at the nearest free snapped point one grid square from the centre towards the home end, and it is selected

#### Scenario: Drop outside the field
- **WHEN** a person drops a bunker outside the field
- **THEN** nothing is added

### Requirement: Placement snaps to a step

Bunker positions SHALL snap to a step of half the grid size (5 ft on the default field), measured from the field centre. Holding the snap override key while dragging SHALL place the bunker freely.

#### Scenario: Snap to half grid
- **WHEN** a bunker is dropped 7 ft right of and 12 ft up from the centre on a 10 ft grid
- **THEN** it is placed at 5 ft right and 10 ft up

#### Scenario: Free placement
- **WHEN** a bunker is dropped with the snap override key held
- **THEN** it is placed exactly at the drop point

### Requirement: Bunkers stay on the field

The editor SHALL keep every bunker's centre inside the field while moving it.

#### Scenario: Drag past the edge
- **WHEN** a person drags a bunker beyond the field's edge
- **THEN** the bunker stops at the edge

### Requirement: Twins follow the layout's symmetry

When the layout's symmetry is not `none`, adding a bunker SHALL also add its twin at the mirrored position, and moving, rotating or deleting either one SHALL do the same to the other. A bunker placed on the symmetry's own axis or centre SHALL have no twin.

#### Scenario: Placing adds a twin across the 50
- **WHEN** the symmetry is mirror across the 50 and a person places a snake 15 ft right of centre and 20 ft towards one start box
- **THEN** a second snake appears 15 ft right of centre and 20 ft towards the other start box, linked as its twin

#### Scenario: Moving a twin moves its partner
- **WHEN** a person drags either bunker of a twin pair
- **THEN** the other moves to the mirrored position

#### Scenario: Rotating a twin rotates its partner
- **WHEN** a person rotates either bunker of a twin pair
- **THEN** the other takes the mirrored rotation

#### Scenario: Deleting a twin deletes its partner
- **WHEN** a person deletes either bunker of a twin pair
- **THEN** both are removed

#### Scenario: Bunker on the 50 has no twin
- **WHEN** the symmetry is mirror across the 50 and a person places a bunker on the 50
- **THEN** only one bunker is added

#### Scenario: Unpaired bunkers stay unpaired
- **WHEN** a person moves a bunker that has no twin off the 50
- **THEN** no twin is added

#### Scenario: Moving a twin onto the axis
- **WHEN** a person drags one bunker of a twin pair onto or across the 50
- **THEN** the pair would overlap, so the drag stops one snap step short of the 50 on the side it started

#### Scenario: Rotating a twin across the 50 keeps it facing its own end
- **WHEN** the symmetry is mirror across the 50 and a dorito is rotated to point at the 50
- **THEN** its twin also points at the 50 from the other side

### Requirement: A person can change the layout's symmetry

The editor SHALL let a person choose between mirror across the 50, mirror side to side, rotate around the centre, and none.

#### Scenario: Switching to none unlinks twins
- **WHEN** a person sets symmetry to none
- **THEN** every bunker stays where it is and no bunker is linked as a twin

#### Scenario: Switching between symmetric modes repositions twins
- **WHEN** a person switches from mirror across the 50 to rotate around the centre
- **THEN** each linked twin moves to its partner's position under the new symmetry, and unlinked bunkers do not move

#### Scenario: Switching symmetry when a bunker sits on the new axis
- **WHEN** a twin pair's source sits on the new symmetry's axis
- **THEN** the pair is unlinked and both bunkers stay where they are

### Requirement: A person can select, rotate, nudge and delete bunkers

The editor SHALL let a person select a bunker by clicking it or choosing it in the bunker list, then rotate, nudge or delete it with on-screen controls or the keyboard.

#### Scenario: Rotate in steps
- **WHEN** a bunker is selected and the person presses the rotate key
- **THEN** its rotation increases by 15 degrees, wrapping from 345 to 0, and Shift with the rotate key turns it the other way

#### Scenario: Set an exact rotation
- **WHEN** a person types 45 into the selected bunker's rotation field
- **THEN** the bunker's rotation becomes 45 degrees

#### Scenario: Nudge with arrow keys
- **WHEN** a bunker is selected and the person presses an arrow key
- **THEN** it moves one snap step in that direction, staying on the field

#### Scenario: Delete
- **WHEN** a bunker is selected and the person presses Delete or Backspace
- **THEN** it is removed and nothing is selected

### Requirement: Placed bunkers are listed as text

The editor SHALL list every placed bunker with its name, position from the centre and rotation, in the display unit, so the layout can be read and edited without the canvas.

#### Scenario: List shows positions in feet
- **WHEN** a dorito sits 10 ft right of centre and 30 ft from the 50, rotated 45 degrees, and the display unit is feet
- **THEN** the list shows the dorito with x 10 ft, y 30 ft and 45 degrees

#### Scenario: Choosing in the list selects on the field
- **WHEN** a person chooses a bunker in the list
- **THEN** that bunker is selected on the field

### Requirement: Changes can be undone and redone

The editor SHALL let a person undo and redo layout changes, at least the last 100, with on-screen buttons and Ctrl+Z / Ctrl+Shift+Z (Cmd on macOS). A whole drag SHALL count as one change.

#### Scenario: Undo a drag
- **WHEN** a person drags a bunker and then undoes
- **THEN** the bunker and its twin return to where they were before the drag

#### Scenario: Redo after undo
- **WHEN** a person undoes a change and then redoes
- **THEN** the change is applied again

#### Scenario: A new change clears redo
- **WHEN** a person undoes, then makes a new change
- **THEN** redo is no longer available

### Requirement: A person can set the field size

The editor SHALL let a person set the field's length, width and grid size in the display unit. A size that would leave any bunker off the field SHALL be refused, naming the bunkers in the way.

#### Scenario: Resize an empty field
- **WHEN** a person sets the field to 180 x 120 ft
- **THEN** the field is drawn at that size with the 50 still at its centre

#### Scenario: Resize that would strand a bunker
- **WHEN** a bunker sits 70 ft from the 50 and a person sets the length to 120 ft
- **THEN** the size does not change and the editor says which bunker is in the way

#### Scenario: Out of range values
- **WHEN** a person enters a length or width of 0 or above the maximum the schema allows, or a grid size of 0
- **THEN** the value is refused with a message and the field does not change

### Requirement: Distances are shown in feet or metres

The editor SHALL show every distance in the person's chosen display unit, feet by default, while the layout keeps storing metres.

#### Scenario: Switch to metres
- **WHEN** a person switches the display unit to metres
- **THEN** field size, grid size and bunker positions are shown in metres, and the stored layout is unchanged
