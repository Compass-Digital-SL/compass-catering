# Long Linen: design notes

A Compass Digital portfolio concept for an event caterer in Colombo. Not a real business.

## Direction
- **Point of view:** the ceiling. The camera looks straight down (with a slight lean) on one long banquet table for twenty.
- **Story:** the printed order of a menu. Each course is one scroll chapter: the cloth, the place settings, starters, rice and curry, dessert, then the lights go down and the chairs are pushed back.
- **Photo reveal:** after each course is set, a folded linen napkin opens in two folds to show that course's photograph, grows to fill the screen, and clears away.
- **Feel:** a calm, well-run event. Charcoal room, white linen, one pistachio runner.

## Type
- Display: Gloock 400 (self-hosted, OFL)
- Body and interface: Onest 400/500/600 (self-hosted, OFL)

## Colour
| Token | Hex | Use |
|---|---|---|
| ground | #1E1E1E | room, page background |
| raised | #262625 | panels |
| linen | #F4F3EE | menu cards, table, place card |
| pistachio | #93C572 | runner, active course rule, primary button |
| pistachio-deep | #3F6A22 | text on linen |
| text-2 | #BDBDB6 | secondary text on charcoal |

## Navigation
A printed menu header across the top: the brand, then the courses in order separated by small linen diamonds. A pistachio rule slides under the course in view. On phones the header folds into one line that names the current course and unfolds into a printed card.

## 3D
three.js r187 (tree-shaken bundle, `assets/vendor/three-lite.min.js`, loaded with a dynamic import so the form works without it). Instanced meshes for the twenty places, procedural linen, wood and floor textures on canvases, RoomEnvironment lighting, soft shadows. Scroll drives one number, `t` from 0 to 6, through GSAP ScrollTrigger. Drag turns the table, the pointer leans the camera. Phones see the table turned lengthwise.

Skipped on reduced motion, no WebGL or very low-power devices: the page then shows each course's photo under its card.

## Form
An event planner. A guest slider (10 to 300) stretches long tables of up to 40 seats on a tilted floor plan, chips choose the event, service style and meal, "+ word" buttons help write the food wish, and a tent place card fills in live. Sending opens WhatsApp or email with the request written in. Nothing is booked or paid.

## Gallery
"Tables we've set" is a runner of photos laid along a tilted strip; drag or swipe, tap to open a photo with its caption. Stock photos, marked as such.
