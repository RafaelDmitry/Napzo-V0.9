# Napzo Travel Ticket Lab v0.9

Napzo is a location alarm for passengers. Pin your stop and choose when to wake up based on distance, remaining route length, or estimated arrival time.

[Try Napzo v0.9](https://rafaeldmitry.github.io/Napzo-V0.9/) and select **Open in Browser** → **Try simulation** to test the alarm without GPS.

## Run locally

With Node.js 24 installed, run `npm run dev` from the project root and open [localhost:4173](http://localhost:4173/). Run `npm test` to check the alarm logic and `npm run build` to create the server bundle.

## Credits and map data

The slider is adapted from pacekit's Motion Slider (https://21st.dev/@pacekit/components/motion-slider, https://ui.pacekit.dev/r/motion-slider.json). The segmented selector and theme change are independent CSS/JS adaptations of Théo Balick's segmented control and Arunachalam's theme wipe on 21st.dev. Original vehicle artwork, ride animations and ticket layout. The user-provided Napzo Railway assets include the Zozo sprite, mark and fonts. Leaflet, Lucide and font licenses are included in web/ To rebuild component.js, run npm ci in src followed by npm run build.
Semarang vector tiles in web/tiles are an extract via https://openfreemap.org/ in OpenMapTiles format, © OpenStreetMap contributors (ODbL, https://www.openstreetmap.org/copyright). Remaining map tiles are fetched as needed. Global text searches sent on submit use Photon. GPS distances and alarms run locally and are not continuously reliable if the device is asleep or the tab is hidden. In the original Radius mode transport changes the interaction and the trigger uses straight-line distance.

## v0.4 experiment

Open the Zozo gallery from the mascot or the selected transport name. Choose an outfit and confirm to update the ticket and radius slider. The generated artwork in web/assets/zozo-travel.png includes seven travel outfits and two pajama poses. The original sleeping sprite appears while monitoring. Try simulation walks through sleep, approach and arrival without using GPS.

## v0.5 experiment

Select Radius for straight-line distance, Route for remaining path length (100 m to 5 km), or ETA (1 to 30 minutes). Set a destination first. Choose Set route, then use GPS, pick the origin on the map, or trace a path in travel order and enter an average speed. The bell marks the modeled trigger. An already-satisfied threshold triggers immediately. Unfold the map for more room.

OSRM via FOSSGIS (https://routing.openstreetmap.de/about.html) handles car and foot routes. Bus and motorbike use the car profile as an estimate. Train, boat and plane use user-drawn paths. No timetable or live traffic data. The browser sends endpoints on explicit automatic planning and for off-route recalculation. Server logs may contain coordinates. Manual route matching is local. Web tracking relies on foreground GPS fixes and can fail when the screen locks or connectivity drops.

The Semarang samples use OpenStreetMap geometry from OpenFreeMap rail tiles and FOSSGIS car and walking routes, © OpenStreetMap contributors (https://www.openstreetmap.org/copyright), ODbL. Rail and road example durations are simulated. A sample can only run in simulation. GPS alarms require a separate route setup. Snapping ends at the nearest routable point. Dashed endpoint connectors are excluded from distance. ETA weights per-segment time by recent GPS progress. Leaving a drawn path pauses the alarm until the user returns. The browser does not save path coordinates to local storage.

Test geometry and timing with `node src/path.test.cjs`. The browser demo runs in ten seconds, stopping where the chosen threshold is crossed.

## v0.6 · Smart Transit

Open Schedule, choose Rail or Transjakarta, and enter an origin, destination, date and earliest departure (WIB). Select a departure to preview stop times, then use that trip. Direct journeys only. Stop uses the number of stops before arrival. Smart takes whichever threshold comes first, remaining minutes or stops. Zero stops means arrival. In GPS mode the arrival trigger accepts the final 20 m along the route within 40 m of its geometry. Try simulation advances to the trigger in ten seconds, with the schedule arrival time shown. Real trips use GPS progress, segment times and estimated pace. Start when on board. GPS position alone cannot distinguish services sharing a track. There is no live vehicle, disruption, traffic or holiday feed. The difference from the planned trip is an estimate. Keep the tab visible and the screen awake.

Static data adapted 29 Dec 2026. Rebuild from the five extracted directories with python3 src/import_gtfs.py INPUT_DIRECTORY. The importer groups stop sequences, attaches stops to the route polyline and excludes inconsistent times and unusable geometries. Schedule data downloads only when opening a transit tab. No GPS position is sent to a schedule provider.

- bus/ from https://gtfs.transjakarta.co.id/files/file_gtfs.zip, GTFS Static © 2026 PT Transportasi Jakarta https://ppid.transjakarta.co.id/informasi/berkala under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Bus times are estimates from frequency intervals. 233 route codes in this snapshot.
- train/, lrt-jakarta/, lrt-jabodebek/ and lrt-palembang/ from https://modahub.petakpeta.com/gtfs/ (mrt-jakarta.zip, lrt-jakarta.zip, lrt-jabodebek.zip, lrt-palembang.zip). Community timetables. Credit ModaHub by PetakPeta and © OpenStreetMap contributors. Adapted rail database under ODbL 1.0, individual contents under DbCL 1.0. See web/transit for notices and transformed data.
- Use node src/services.test.cjs to check geometry, calendars, frequency calculations and alarm thresholds. Manual planning and Semarang simulations remain available outside these feeds.

## v0.7 · Zozo

Seven hand-coded layered SVG outfits and three pajama states with CSS motion. Open the gallery from Zozo or the selected transport name. Settings switches between vector and classic artwork. Reduced motion is supported. The transit and gallery selectors use a Motion layout transition adapted from Build UI Animated Tabs listed on 21st.dev. See web/vendor/animated-tabs.txt. The Motion Slider also supports stop and Smart triggers.

### Jakarta and Semarang examples

The location search includes Jakarta, Semarang and additional suggestions. Typed searches span cities. Enter submits global search. Jakarta starts at Bundaran HI, or Monas for bus users. Selecting a local suggestion saves only the example city preference alongside existing settings. The starting pin is an example destination. The location control uses GPS separately.

Jakarta shortcuts open the direct timetable for Lebak Bulus to Bundaran HI or Blok M to Monumen Nasional. Route and ETA support preloaded examples to Bundaran HI (MRT, car, motorbike, walking) and Monas (bus). The planner can switch examples between Jakarta and Semarang. See web/vendor/jakarta.txt for attribution. The Jakarta basemap requires an internet connection.

## v0.8 · Flight and marine tickets

Select Plane or Boat and open Timetable or Time. Choose a sample and run Try simulation, or select Manual to enter a ticket. Airport search supports IATA, ICAO where recorded, city and airport names. Port search supports port codes and names. For ships, enter up to eight intermediate calls, with a date and time at each, and optionally wake before an earlier port. Times are interpreted in each directory location's time zone. Skipped local hours are rejected. Repeated hours can be disambiguated. Enter any known delay in minutes. The flight number or ship name is a label. This version has no live airline, AIS or ferry feed. Examples, map arcs and simulated motion are illustrative only. Port coordinates can be city centroids. Check the correct terminal and time zones against the ticket.

The Time trigger uses a local timestamp and needs no GPS or internet once armed. A real ticket can also be used in Radius mode by enabling the backup time checkbox. The first trigger wins. Keep the screen on and tab awake. Browser suspension, muted audio and page closure can delay or prevent alarms. Remember this plan stores a draft on the device including trip details. Reopen the appropriate timetable to reuse the draft. Reloading or reopening never arms an alarm by itself. Settings can clear both saved plans. The full site, maps and initial directory downloads still need a connection.

The Motion Slider and Animated Tabs adaptations from 21st.dev also drive the new profile limits and flight/ship picker. Dynamic distance limits apply to Radius and Route. Limits per mode are train 100 m–25 km, bus and car 100 m–10 km, motorbike 100 m–5 km, plane 5–300 km, boat 500 m–50 km and walk 10 m–1 km. Corresponding lead times are 1–60, 1–60, 1–60, 1–30, 5–120, 5–180 and 1–15 minutes. Settings also offers the earlier classic slider ranges. Each mode stores its own preferred values.

Run node src/clock.test.cjs along with the earlier test suites. Rebuild the local directory with python3 src/import_hubs.py INPUT_DIR. The input names are airports.csv (OurAirports), air (mwgg airports.json), and ports (marchah lib/ports.json). See web/vendor/hubs.txt for licenses and provenance. The compiled directory contains 7,561 airports and 1,589 port localities with supported time zones. Coverage is incomplete.

## v0.9 · Live reports and alarm controls

The 21st.dev Build UI Animated Tabs adaptation also switches live sources. Select Plane or Boat, then Live. Pick a report and check the local dates, origin, destination and lead time. Position reports can be linked to a manually entered timetable. The map shows a separate vehicle marker where a recent position is available. Its position does not substitute for passenger GPS. Simulation remains illustrative.

- [ADSB.lol](https://www.adsb.lol/) via the public API under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Radio callsign or six airport areas including Jakarta and Bali. No inferred landing time.
- [Flight data from Avinor](https://www.avinor.no) for six Norwegian arrival boards. A matching updated estimate can adjust a linked alarm.
- [Fintraffic / Digitraffic](https://www.digitraffic.fi/en/marine-traffic/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted passenger ship reports around Finland. A fresh position alone does not verify a crew-entered ETA. Exact destination code and recent metadata required.
- Only these public sources are enabled by default. Optional Aviationstack and VesselAPI adapters are dormant without server secrets. They require independent verification and plan review before enabling. Never put keys in web assets or commit credentials.

The read-only gateway uses provider allowlists, short-lived memory caches and atomic usage limits in DB. The migration in drizzle creates counters only. No passenger locations or ticket records are stored in the database. Saved plans stay on device. Live checks send a callsign, airport or ship identifier as needed. Losing the feed keeps the last alarm time. Check the schedule independently. Sleep, tab suspension, or a muted device can prevent an alarm.

The vector Zozo preview plays the sleep, ringing clock and startled sit-up sequence. The classic art and reduced-motion setting remain available. Optional gradual volume, an unanswered alarm reminder and manual snooze are available. Simulation accelerates snooze and reminder timing. See Settings for the roadmap.

## Zozo in transit

Open /#zozo-travel to preview all seven vector scenes without changing the saved style. Choose a mode with a tap or the arrow keys, then tap Zozo or use Replay to repeat the gesture. The ticket and gallery share the same SVG. Separate poses for waiting, sleeping, waking, ringing and snoozing continue to use the existing artwork.

Each gesture confirms the selected transport. The hat tip, fare card, travel pillow, visor, paper plane, lifebuoy and folded map distinguish the trips at ticket size. Animations settle in 2–3 seconds so the distance and ETA stay easy to read. With system motion reduction or app animations disabled, the props and selected marker remain visible. Check both themes at 320px and wider, including keyboard navigation, a switch to Alarm, and a return to Travel.

Open /#zozo-sleep to see three Zs build from left to right, fade together, and repeat with each breath. Zozo's beak opens slightly with each breath. In /#zozo-wake the same beak opens wider in a yawn and closes before the eye rub. In /#zozo-alarm the bell startles the cat. Its back arches, its fur stands up and its paws and tail trail the jump out of the right edge of the frame. The camera pulls back by up to 4% and shakes briefly around Zozo. Only the portrait moves.

Use Replay or tap the portrait to repeat a gesture without sound. Settings > Animations and the device motion preference control movement. With motion off, all three Zs are visible during sleep and the alert shows Zozo after the cat has left the frame. The small gallery sample stays still to keep attention on the main portrait.
