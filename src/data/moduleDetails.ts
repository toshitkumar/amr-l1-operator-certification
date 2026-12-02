/**
 * Rich beginner-friendly operational details, quick-reference tables, and Do/Don't
 * field checklists for all 10 AMR L1 modules.
 * Generic AMR L1 guidance is clearly labeled; OEM-specific settings must always
 * be verified in your site's official robot manual.
 */

export interface ReferenceRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface ModuleFieldDetail {
  moduleId: number;
  deepDiveTitle: string;
  deepDivePoints: { heading: string; detail: string }[];
  tableTitle: string;
  tableHeaders: [string, string, string];
  tableRows: ReferenceRow[];
  dos: string[];
  donts: string[];
  shiftTip: string;
}

export const MODULE_FIELD_DETAILS: Record<number, ModuleFieldDetail> = {
  1: {
    moduleId: 1,
    deepDiveTitle: 'How AMRs Transform Daily Warehouse Shifts (Detailed Breakdown)',
    deepDivePoints: [
      {
        heading: 'Goods-to-Person (GTP) vs Traditional Walking',
        detail:
          'In a manual warehouse, a picker can walk 12–18 km per shift searching for items in aisles. In a GTP AMR warehouse, operators stay at safe, ergonomic stations while AMRs lift mobile storage racks and queue them neatly at the station.',
      },
      {
        heading: 'Three-Layer Architecture (WMS → Fleet Software → Robot)',
        detail:
          'First, the Warehouse Management System (WMS) receives customer orders. Second, the Fleet Management Software (such as GreyOrange GreyMatter™) chooses the closest available AMR and plans traffic. Third, the AMR drives safely using its own onboard sensors.',
      },
      {
        heading: 'Why L1 Operators Are Critical',
        detail:
          'Even the smartest robots need trained humans. L1 Operators inspect robots before shifts, keep aisles clean, clear minor path blocks, watch battery and fleet alerts, and escalate hardware faults cleanly to L2 technicians.',
      },
    ],
    tableTitle: 'Quick Comparison: AMR vs AGV vs Manual Cart',
    tableHeaders: ['Feature', 'Traditional AGV', 'Industrial AMR (e.g., Ranger)'],
    tableRows: [
      { col1: 'Navigation Method', col2: 'Magnetic tape, buried wire, or fixed line', col3: 'Digital map + LiDAR / vision / floor markers' },
      { col1: 'Blocked Aisle Reaction', col2: 'Stops and waits until human clears path', col3: 'Slows, stops safely, or recalculates alternate path' },
      { col1: 'Layout Change Effort', col2: 'High (physical tape/wire re-installation)', col3: 'Low (software map update by engineering team)' },
      { col1: 'Fleet Coordination', col2: 'Simple fixed loops and zone switches', col3: 'AI-driven dynamic job dispatch & traffic balancing' },
    ],
    dos: [
      'Learn which AMR body types (GTP rack lifter, tote mover, sorter) run in your warehouse zone.',
      'Follow floor lane markings and stay in designated pedestrian walkways.',
      'Check your site OEM manual for exact rated payload limits and operating speeds.',
    ],
    donts: [
      'Never assume an AMR will always move out of your way instantly — always maintain safe distance.',
      'Never ride on, sit on, or use an AMR as a step stool.',
      'Never modify floor markers, reflectors, or rack positions without supervisor approval.',
    ],
    shiftTip:
      'Think of the AMR as a smart electric forklift without a driver: predictable, smooth, and safe when people respect its lanes and sensors.',
  },
  2: {
    moduleId: 2,
    deepDiveTitle: 'Understanding AMR Sensors, Drive Train & Status Hardware',
    deepDivePoints: [
      {
        heading: 'Differential Drive & Caster Stability',
        detail:
          'Most warehouse AMRs use two independent motorized drive wheels (differential drive) so they can spin 360° in place, supported by swivel caster wheels that balance heavy payloads without tipping.',
      },
      {
        heading: 'Safety LiDAR vs 3D Obstacle Cameras',
        detail:
          'The Safety LiDAR sits low on the chassis and scans horizontally like a laser radar to trigger certified safety stops. Optional 3D depth cameras look higher and downward to spot overhanging pallets, forks, or floor hazards.',
      },
      {
        heading: 'Hardware Safety Circuit (E-Stop & Bumper)',
        detail:
          'The red mushroom Emergency Stop button and front tactile bumper are wired directly into the safety relay. Pressing either immediately cuts drive motor power regardless of software state.',
      },
    ],
    tableTitle: 'L1 Hardware Component Quick-Check Guide (Generic AMR)',
    tableHeaders: ['Component', 'Primary Purpose', 'What L1 Operators Check'],
    tableRows: [
      { col1: 'Safety LiDAR Window', col2: '2D laser obstacle & localization scan', col3: 'Clean, dry, scratch-free — wipe only with soft microfiber cloth' },
      { col1: 'Drive & Caster Wheels', col2: 'Traction, turning & load stability', col3: 'No shrink-wrap, zip-ties, strapping, or flat spots' },
      { col1: 'Emergency Stop (E-Stop)', col2: 'Instant motor power cut in danger', col3: 'Unobstructed, intact red cap, twists cleanly to release' },
      { col1: 'Lift Deck / Top Plate', col2: 'Raises mobile rack or carries totes', col3: 'Level surface, free of loose tape, nails, or debris' },
      { col1: 'Charging Contacts', col2: 'Automatic docking power transfer', col3: 'Dry, undamaged, no burn marks or bent pins (visual only)' },
    ],
    dos: [
      'Inspect sensor windows gently from the outside using approved lint-free wipes.',
      'Report cracked covers, loose bolts, or noisy wheel bearings to L2 immediately.',
      'Know the exact location of every E-Stop button on your site’s AMR model.',
    ],
    donts: [
      'Never spray harsh chemical cleaners or pressurized water onto LiDAR or camera lenses.',
      'Never touch bare charging contacts with metal tools or wet hands.',
      'Never open the internal electrical chassis cover — that is strictly L2/OEM work.',
    ],
    shiftTip:
      '80% of "phantom obstacle" stops on a warehouse floor are caused by one simple thing: dust, plastic wrap, or a sticker stuck over the LiDAR window.',
  },
  3: {
    moduleId: 3,
    deepDiveTitle: 'Safety Zones, Stopping Physics & Zero-Harm Rules',
    deepDivePoints: [
      {
        heading: 'How Dynamic Safety Fields Work',
        detail:
          'An AMR projects invisible safety zones using its Safety LiDAR. At higher speeds, the zone stretches farther ahead so the robot has extra braking distance. When turning, the zone shifts in the direction of travel.',
      },
      {
        heading: 'Warning Zone vs Protective Stop Zone',
        detail:
          'Entering the outer Warning Zone (amber) causes the AMR to slow down and sound an audible alert. Entering the inner Protective Stop Zone (red) triggers an immediate safety brake until the area is completely clear.',
      },
      {
        heading: 'Handling Emergencies & Near-Misses',
        detail:
          'If a load tilts, a person slips near an AMR, or the robot behaves erratically, press the nearest E-Stop (on the robot or wall zone E-Stop), secure the aisle, and log an incident report right away.',
      },
    ],
    tableTitle: 'AMR Safety Field Reference (Verify Exact Distances in Site OEM Manual)',
    tableHeaders: ['Safety Zone', 'Visual / Audio Signal', 'Expected Robot & Operator Action'],
    tableRows: [
      { col1: 'Safe Travel Zone (Outer)', col2: 'Solid Green / Normal travel tone', col3: 'Robot runs normal mission speed; pedestrians stay in walkways' },
      { col1: 'Warning Zone (Mid)', col2: 'Flashing Amber / Slowdown beep', col3: 'Robot reduces speed; step back and yield right-of-way' },
      { col1: 'Protective Stop Zone (Inner)', col2: 'Red LED / Immediate brake', col3: 'Robot stops completely; clear area before robot resumes' },
      { col1: 'Emergency Stop (E-Stop)', col2: 'Flashing Red / Brakes locked', col3: 'Hardware power cut; inspect safety before resetting' },
    ],
    dos: [
      'Wear required PPE (high-visibility vest and safety-toe shoes) inside AMR zones.',
      'Approach a stopped AMR from a visible angle and verify status LEDs before stepping close.',
      'Report every near-miss, spilled pallet, or erratic stop to your shift supervisor.',
    ],
    donts: [
      'Never walk directly into an AMR’s path to "test" whether its safety scanner works.',
      'Never step over an AMR or crawl under a raised mobile rack.',
      'Never bypass safety gates, interlocks, or restricted robotics fencing.',
    ],
    shiftTip:
      'Golden Rule: Always treat a silent, stationary AMR as live and ready to move unless its E-Stop is engaged or it is powered completely OFF.',
  },
  4: {
    moduleId: 4,
    deepDiveTitle: 'Power Cycling, Operating Modes & Safe Load Handling',
    deepDivePoints: [
      {
        heading: 'Clean Boot & Sensor Self-Test',
        detail:
          'When powered ON, an AMR runs a 30–90 second self-check: battery health, motor brakes, LiDAR spin-up, Wi-Fi connection, and map localization. Never push or move the robot while it is booting.',
      },
      {
        heading: 'Understanding Operating Modes',
        detail:
          'Auto Mode lets the fleet system dispatch missions. Manual / Jog Mode lets a trained operator slowly reposition the robot (e.g., out of an aisle). Maintenance / Service Mode is reserved for L2 diagnostics.',
      },
      {
        heading: 'Safe Loading & Unloading Discipline',
        detail:
          'Centered weight prevents wheel slip and tipping. Check that cartons do not overhang the rack edges — overhanging flaps can trigger LiDAR sensors or snag on nearby racking.',
      },
    ],
    tableTitle: 'Typical AMR Status LED Guide (Generic — Confirm With OEM Chart)',
    tableHeaders: ['Indicator State', 'Typical Meaning', 'L1 Operator Action'],
    tableRows: [
      { col1: 'Solid / Slow Blue or Green', col2: 'Healthy & executing autonomous mission', col3: 'No action needed — keep travel path clear' },
      { col1: 'Flashing Amber / Yellow', col2: 'Obstacle detected, paused, or low battery', col3: 'Inspect path for debris or monitor auto-charging' },
      { col1: 'Pulsing Cyan / Green at Dock', col2: 'Docked and actively charging battery', col3: 'Do not disturb until required charge level is reached' },
      { col1: 'Solid / Flashing Red', col2: 'E-Stop active or hardware/navigation fault', col3: 'Check E-Stop & surroundings; escalate persistent fault to L2' },
    ],
    dos: [
      'Complete a 30-second walk-around check before turning a robot ON.',
      'Wait for the robot to finish its full shutdown sequence before cutting main power.',
      'Use the User-Controlled Robot Simulator to practice safe driving, lifting, and E-Stop recovery.',
    ],
    donts: [
      'Never pull the battery breaker while the onboard computer is still running (can corrupt map files).',
      'Never exceed the rated weight or stack tall unstable cartons on an AMR.',
      'Never switch a robot into Auto Mode while people or tools are inside its work cell.',
    ],
    shiftTip:
      'If you ever need to move a live AMR in Manual mode, use Creep/Slow speed, keep two eyes on corners, and keep one thumb near E-Stop.',
  },
  5: {
    moduleId: 5,
    deepDiveTitle: 'How SLAM, Localization, Waypoints & Dynamic Rerouting Work',
    deepDivePoints: [
      {
        heading: 'Mapping vs Localization',
        detail:
          'Mapping happens once during commissioning (building the blueprint of walls, columns, and racks). Localization happens every millisecond during a shift — the AMR compares live LiDAR scans (or floor QR codes) against the saved map to know its exact X, Y, and angle.',
      },
      {
        heading: 'Why Localization Fails in Real Warehouses',
        detail:
          'If permanent landmarks (like a row of racks) are moved without updating the map, or if a floor QR marker is torn/covered by tape, or if wheels slip on an oil/water spill, the robot may lose confidence in its position and stop safely.',
      },
      {
        heading: 'Waypoints, Traffic Lanes & Auto-Rerouting',
        detail:
          'Warehouse maps define one-way highways, intersection priorities, keep-out zones, and named stops (pickup, picking, QC, charging). When an aisle is blocked, the path planner computes a safe detour around the obstacle.',
      },
    ],
    tableTitle: 'Navigation Problem Symptoms & L1 Operator Response',
    tableHeaders: ['Navigation Symptom', 'Common Warehouse Cause', 'Safe L1 Action'],
    tableRows: [
      { col1: 'Robot stops in open aisle', col2: 'Dust on LiDAR or low-hanging wrap/tape', col3: 'Inspect area, clean LiDAR lens gently, check dashboard' },
      { col1: 'Localization Lost alert', col2: 'Damaged floor QR tag or wet wheel slip', col3: 'Clean spill, check QR tag condition, follow site relocalize SOP' },
      { col1: 'Repeated rerouting loop', col2: 'Unreported pallet blocking main corridor', col3: 'Move pallet to marked staging bay to reopen highway' },
      { col1: 'Docking misalignment', col2: 'Debris or crooked rack feet at station', col3: 'Clear floor debris and report bent dock guides to L2' },
    ],
    dos: [
      'Keep aisles, intersections, and floor QR/fiducial codes clean and unobstructed.',
      'Practice assigning ordered stops and watching obstacle rerouting in Simulator #2.',
      'Report spilled liquids immediately — slippery floors cause odometry drift.',
    ],
    donts: [
      'Never drag or shove an active AMR sideways — it breaks localization instantly.',
      'Never place pallets inside marked keep-out zones or in front of docking targets.',
      'Never edit warehouse map files unless you are an authorized robotics engineer.',
    ],
    shiftTip:
      'Think of floor QR tags and warehouse pillars as the AMR’s "street signs" — if they are hidden or dirty, the robot safely stops instead of guessing.',
  },
  6: {
    moduleId: 6,
    deepDiveTitle: 'Reading Fleet Dashboards, Task Queues & Traffic Alerts',
    deepDivePoints: [
      {
        heading: 'Mission Lifecycle in a Fleet System',
        detail:
          'Every job moves through clear stages: Queued (waiting for robot) → Assigned (AMR selected) → En Route to Pickup → Loading/Lifting → En Route to Station → Unloading → Completed.',
      },
      {
        heading: 'Fleet Health Indicators Operators Watch',
        detail:
          'During peak hours, watch four numbers: Active Robots vs Offline Robots, Stuck/Blocked Alerts, Low-Battery Queue at Chargers, and Station Starvation (stations waiting too long for racks).',
      },
      {
        heading: 'Simulated Training UI vs Site Production UI',
        detail:
          'Every warehouse customizes its fleet console (for example GreyMatter™ dashboards or site-specific FMS screens). Focus on universal operator concepts: robot status, mission ID, battery %, and alert priority.',
      },
    ],
    tableTitle: 'Fleet Alert Priority & Operator Triage Matrix',
    tableHeaders: ['Alert Priority', 'Example Fleet Alert', 'Target L1 Action'],
    tableRows: [
      { col1: 'CRITICAL (Red)', col2: 'E-Stop triggered / Collision / Fire interlock', col3: 'Respond immediately on floor, verify human safety first' },
      { col1: 'HIGH (Orange)', col2: 'Robot blocked > 2 min / Critical battery (<15%)', col3: 'Inspect robot location, clear aisle block, send to charger' },
      { col1: 'MEDIUM (Amber)', col2: 'Wi-Fi brief drop / Charger bay occupied queue', col3: 'Monitor for auto-recovery; rebalance bays if needed' },
      { col1: 'INFO (Blue/Green)', col2: 'Opportunity charging / Mission completed', col3: 'Normal automated operation — no action required' },
    ],
    dos: [
      'Check the fleet alert feed at the start of your shift and every 15–30 minutes.',
      'Verify robot physical safety on the floor BEFORE clicking "Resume" or "Clear Fault" remotely.',
      'Record the Robot ID, Mission ID, and exact timestamp whenever escalating a fleet alert.',
    ],
    donts: [
      'Never blindly clear or acknowledge critical alerts without checking the robot.',
      'Never cancel active WMS missions without following your shift lead’s exception SOP.',
      'Never share your personal FMS login credentials with untrained staff.',
    ],
    shiftTip:
      'One blocked robot in a narrow main aisle can back up 8 robots behind it within 2 minutes — clearing aisle blocks quickly keeps the whole shift on target.',
  },
  7: {
    moduleId: 7,
    deepDiveTitle: 'Battery Chemistry, Opportunity Charging & Thermal Safety',
    deepDivePoints: [
      {
        heading: 'Why Opportunity Charging Extends Shift Uptime',
        detail:
          'Modern lithium-ion / LiFePO4 AMR batteries are designed for short, frequent top-ups (opportunity charging) during quiet periods instead of draining to 0%. Keeping batteries mostly between 25% and 85% maximizes both uptime and battery lifespan.',
      },
      {
        heading: 'How Automatic Low-Battery Docking Works',
        detail:
          'When battery falls to the configured Low-Battery threshold (e.g., 25%), the fleet controller pauses new tasks (or suspends the current multi-stop route safely), navigates the AMR to an open charging station, engages the charging contacts, and resumes work automatically once charged to target %.',
      },
      {
        heading: 'Critical Battery Hazard Warning Signs',
        detail:
          'Swelling, hissing sounds, chemical/burning odor, smoke, or abnormal heat on a battery pack or charger is an immediate emergency. Never touch a damaged lithium battery — activate site emergency response and evacuate the area.',
      },
    ],
    tableTitle: 'Generic Battery State-of-Charge (SoC) Action Guide',
    tableHeaders: ['Battery Range', 'Status Level', 'Expected Fleet & L1 Operator Behavior'],
    tableRows: [
      { col1: '60% – 100%', col2: 'Healthy / High', col3: 'Full mission availability across all warehouse zones' },
      { col1: '30% – 59%', col2: 'Normal / Opportunity', col3: 'Completes tasks; may opportunity-charge when idle' },
      { col1: '20% – 29%', col2: 'Low Battery Auto-Charge', col3: 'Fleet automatically routes AMR to nearest open charger' },
      { col1: 'Below 15%', col2: 'Critical Low Battery', col3: 'Urgent L1 intervention; avoid deep discharge / dead stop in aisle' },
    ],
    dos: [
      'Keep charging bays completely clear of empty pallets, cartons, and shrink wrap.',
      'Check that charging indicator lights switch to "Charging" after docking.',
      'Test automatic low-battery docking and mission resume in Simulator #2!',
    ],
    donts: [
      'Never park a dead AMR overnight without charging or reporting it — deep discharge damages cells.',
      'Never use an unapproved charger or damaged power cord.',
      'Never place water bottles, drinks, or flammable cardboard next to charging stations.',
    ],
    shiftTip:
      'If a robot docks at a charger but the battery percentage does not rise after 2 minutes, check for misalignment or charger breaker trip and alert L2.',
  },
  8: {
    moduleId: 8,
    deepDiveTitle: 'Structured L1 Troubleshooting Method & Escalation Handoff',
    deepDivePoints: [
      {
        heading: 'The 4-Step L1 Triage Loop (STOP → LOOK → CHECK → ACT/ESCALATE)',
        detail:
          '1. STOP & make the area safe. 2. LOOK physically at wheels, bumper, E-Stop, floor, and load. 3. CHECK the robot display and fleet dashboard message. 4. ACT only if within approved L1 SOP — otherwise tag out and escalate to L2.',
      },
      {
        heading: 'Preventing Repeat Failures',
        detail:
          'If you clear the same fault twice on the same robot in one shift (for example, repeated wheel stall or repeated charging failure), stop resetting it! Quarantine the unit and escalate to L2 so a small issue does not become costly hardware damage.',
      },
      {
        heading: 'What a Great L2 Escalation Ticket Includes',
        detail:
          'Include 5 facts: Robot ID, Exact Location/Aisle, Exact Dashboard Message/Code (verbatim from screen — never guess), What happened right before the stop, and Photo if safe.',
      },
    ],
    tableTitle: 'Clear L1 Operator vs L2 Technician Boundary',
    tableHeaders: ['Situation', 'L1 Operator Scope', 'L2 Technician / OEM Scope'],
    tableRows: [
      { col1: 'Obstacle / Debris in Path', col2: 'Clear debris safely & resume via SOP', col3: 'Recalibrate LiDAR if false stops persist' },
      { col1: 'E-Stop Pressed', col2: 'Verify safety, twist-release, reset per SOP', col3: 'Replace damaged E-Stop switch or safety relay' },
      { col1: 'Wi-Fi / Comms Lost', col2: 'Note dead-zone location & verify robot power', col3: 'Diagnose access points, antenna, or onboard NIC' },
      { col1: 'Mechanical / Electrical Fault', col2: 'Power down / tag out safely & create ticket', col3: 'Open chassis, replace motors, boards, or batteries' },
    ],
    dos: [
      'Always read the exact message on the robot screen or fleet console before acting.',
      'Move quarantined/faulty robots to the designated Maintenance Bay when safe and authorized.',
      'Use official site error code lookup manuals — never guess undocumented codes.',
    ],
    donts: [
      'Never open chassis panels, unplug internal wiring, or bypass safety fuses.',
      'Never power-cycle a faulting robot repeatedly more than your SOP allows (usually max 1–2 tries).',
      'Never ignore grinding noises, burning smells, or wobbling wheels.',
    ],
    shiftTip:
      'A fast, accurate L2 escalation with Robot ID + exact fault message + aisle location cuts repair downtime in half.',
  },
  9: {
    moduleId: 9,
    deepDiveTitle: 'Daily Pre-Shift Inspection & Clean Shift Handover',
    deepDivePoints: [
      {
        heading: 'Why 2-Minute Daily Inspections Prevent 2-Hour Breakdowns',
        detail:
          'Catching a wrapped piece of stretch film on a caster wheel or a smudged LiDAR lens at the start of a shift takes 60 seconds. Ignoring it leads to motor overheating, localization faults, and aisle jams during peak shipping.',
      },
      {
        heading: 'Top-to-Bottom Walkaround Pattern',
        detail:
          'Follow the same clock-wise habit every shift: Top Lift Deck → Chassis Corners & Covers → E-Stop & Display → Safety LiDAR & Cameras → Front/Rear Bumpers → Drive & Caster Wheels → Charging Contacts.',
      },
      {
        heading: 'Zero-Gap Shift Handover',
        detail:
          'At shift end, log total active robots, any quarantined units with ticket numbers, charging station issues, and floor hazards (like damaged tape/QR markers) so the incoming shift starts smoothly.',
      },
    ],
    tableTitle: 'Recommended L1 Inspection & Cleaning Cadence (Generic SOP)',
    tableHeaders: ['Check Item', 'Frequency', 'Pass Condition'],
    tableRows: [
      { col1: 'Visual Walkaround & E-Stop', col2: 'Start of every shift', col3: 'No cracks, E-Stop clear, display readable' },
      { col1: 'LiDAR & Camera Lens Wipe', col2: 'Daily (or dusty shifts)', col3: 'Clean glass using approved dry/microfiber wipe' },
      { col1: 'Wheel & Underside Check', col2: 'Daily', col3: 'Zero wrapped film, straps, or loose debris' },
      { col1: 'Charging Bay Inspection', col2: 'Daily', col3: 'Bay clean, power indicator ON, dock secured' },
    ],
    dos: [
      'Use the digital inspection checklist in this module to practice documenting pass/fail defects.',
      'Tag any robot with physical damage "OUT OF SERVICE – DO NOT RUN" immediately.',
      'Brief the incoming shift operator clearly on open L2 tickets.',
    ],
    donts: [
      'Never mark checklist items "PASS" without physically inspecting the robot.',
      'Never reach under a robot while it is powered ON to pull out debris.',
      'Never leave cleaning cloths or tools sitting on top of an AMR or charger.',
    ],
    shiftTip:
      'Treat your pre-shift inspection like a pilot’s walkaround — consistent habits protect both your coworkers and the fleet.',
  },
  10: {
    moduleId: 10,
    deepDiveTitle: 'Certification Readiness: Practical Tasks, Safety Gate & Final Exam',
    deepDivePoints: [
      {
        heading: '4 Mandatory Safety-Critical Practical Tasks',
        detail:
          'Safety Zones & Pedestrian Clearance, Pre-Operation Inspection, Charging Safety, and Emergency Stop Recovery are strict mandatory gates. Even with a 100% written exam score, failing any safety-critical practical task blocks certification until passed.',
      },
      {
        heading: '30-Question Randomized Final Examination',
        detail:
          'Covers all 10 modules in randomized order with shuffled answer choices. Default passing score is 80% with up to 3 attempts (configurable by your Training Administrator). Every attempt is saved for audit compliance.',
      },
      {
        heading: 'Instant Verifiable Digital Credential',
        detail:
          'Once all 10 modules, all 10 practical tasks (including the 4 safety-critical gates), and the Final Exam are passed, you can generate your official A4 Landscape PDF Certificate with a unique ID and scannable verification QR code.',
      },
    ],
    tableTitle: 'AMR L1 Certification Requirements Checklist',
    tableHeaders: ['Requirement', 'Completion Standard', 'Enforcement'],
    tableRows: [
      { col1: '10 Learning Modules', col2: 'All lessons, interactive labs & module quizzes passed', col3: 'Tracked server-side with xAPI 1.0.3' },
      { col1: 'Module 03 Safety Checkpoint', col2: 'Mandatory pass before certification', col3: 'Hard server-side gate' },
      { col1: '10 Practical Tasks (Module 10)', col2: '10/10 passed including 4 safety-critical tasks', col3: 'Safety fail blocks cert regardless of score' },
      { col1: 'Final Certification Exam', col2: '30 randomized MCQs, ≥ 80% (default), max 3 attempts', col3: 'Every attempt persisted in audit DB' },
    ],
    dos: [
      'Review any missed module quizzes and practice both live Robot Simulators before taking the Final Exam.',
      'Take your time reading safety questions carefully — think "human safety first".',
      'Download and verify your QR certificate immediately after passing.',
    ],
    donts: [
      'Do not rush through the 4 safety-critical practical tasks.',
      'Do not guess blindly on the Final Exam — use your 3 attempts wisely after reviewing explanations.',
    ],
    shiftTip:
      'Congratulations on reaching Module 10! Complete the 10 Practical Tasks below, then launch the 30-Question Final Exam.',
  },
};
