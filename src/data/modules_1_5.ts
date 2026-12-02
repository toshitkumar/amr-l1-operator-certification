import type { CourseModule } from '../types';

export const MODULES_1_5: CourseModule[] = [
  // =========================================================================
  // MODULE 01 – Introduction to AMR
  // =========================================================================
  {
    id: 1,
    code: 'MOD-01',
    title: 'Introduction to Autonomous Mobile Robots (AMR)',
    shortTitle: 'Intro to AMR',
    estimatedMinutes: 20,
    intro:
      'Welcome to AMR L1 Operator Certification. In this first module, you will learn in simple English what an Autonomous Mobile Robot (AMR) is, how it differs from an older AGV, how AMRs help warehouse teams, and how GreyOrange Ranger AMRs work with GreyMatter software.',
    guidanceLabel: 'Generic Industrial AMR Guidance + Verified GreyOrange Product Overview',
    diagramType: 'workflow',
    objectives: [
      'Explain what an Autonomous Mobile Robot (AMR) does in a warehouse.',
      'Compare AMR and AGV navigation clearly.',
      'Identify the main types of industrial AMRs and warehouse workflows.',
      'Describe the role of GreyOrange Ranger AMRs and GreyMatter software.',
    ],
    lessons: [
      {
        id: 'm1-l1',
        title: '1. What is an Autonomous Mobile Robot (AMR)?',
        durationMin: 3,
        summary:
          'An AMR is an industrial robot that moves goods across a warehouse on its own using onboard sensors, maps, and smart software — without needing wires or magnetic tape on the floor.',
        steps: [
          'An AMR uses sensors (such as LiDAR and cameras) to see the warehouse around it in real time.',
          'It understands its own location on a digital map of the warehouse.',
          'When a job arrives, the AMR plans the safest and fastest path to pick up or deliver goods.',
          'If a person or pallet blocks the aisle, the AMR slows down, stops safely, or drives around the obstacle.',
        ],
        keyPoints: [
          'AMR stands for Autonomous Mobile Robot.',
          'AMRs work safely alongside trained warehouse operators.',
          'Operators do not walk miles each shift — the robots bring goods to the station.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l2',
        title: '2. AMR vs AGV (Key Differences)',
        durationMin: 3,
        summary:
          'An AGV (Automated Guided Vehicle) follows a fixed track like magnetic tape, wires, or painted lines. An AMR navigates freely using onboard intelligence and sensors.',
        steps: [
          'AGV (Fixed Path): Follows floor tape, buried wire, or QR-only tracks. If an obstacle blocks the track, an AGV stops and waits until a human moves the obstacle.',
          'AMR (Smart Navigation): Uses a digital map and sensors. If an aisle is blocked, an AMR can calculate a new route automatically (where floor rules allow).',
          'Setup Speed: Changing an AGV path requires re-taping or cutting the floor. Changing an AMR route only needs a quick software map update.',
        ],
        keyPoints: [
          'AGV = Fixed guide track on the floor; stops and waits on obstacles.',
          'AMR = Dynamic map-based navigation; reroutes around blocked paths.',
          'AMRs adapt quickly when warehouse layouts or peak-season aisles change.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l3',
        title: '3. Applications in Modern Warehouses',
        durationMin: 3,
        summary:
          'AMRs handle repetitive heavy transport so human operators can focus on accurate picking, packing, quality checks, and exception handling.',
        steps: [
          'Goods-to-Person (GTP) Picking: AMRs carry storage racks or totes directly to an ergonomic picking station.',
          'Put-Away & Replenishment: After receiving goods at the dock, AMRs move stock into storage zones.',
          'Parcel Sortation: Mobile sorting AMRs move packages from induction points to shipping chutes.',
          'Cross-Docking & Pallet Transport: Heavy-duty AMRs move full pallets between inbound, staging, and outbound docks.',
        ],
        keyPoints: [
          'Reduces operator walking fatigue and manual pushing injuries.',
          'Improves order accuracy and click-to-door fulfillment speed.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l4',
        title: '4. Types of Industrial AMRs',
        durationMin: 3,
        summary:
          'Warehouses use different AMR body styles depending on the payload weight and job type.',
        steps: [
          'Under-Ride / Rack-Carrying AMRs (GTP): Drive underneath mobile storage racks (Mobile Stock Units), lift them, and bring them to pick stations.',
          'Tote-to-Person (TTP) AMRs: Carry individual bins or totes for high-density order picking.',
          'Sortation / Conveyor-Top AMRs: Carry individual parcels and tilt or convey them into sortation bins.',
          'Assisted Picking AMRs: Travel beside human associates in person-to-goods aisles to carry picked items.',
          'Heavy Pallet / Tugger AMRs: Move full pallets or tow wheeled carts over long warehouse distances.',
        ],
        keyPoints: [
          'Always verify the robot type and load limit in your site OEM manual before loading.',
          'Never place oversized or unbalanced loads on an AMR.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l5',
        title: '5. How an AMR Works (Sense → Plan → Act)',
        durationMin: 3,
        summary:
          'Every AMR follows a continuous loop hundreds of times per minute: Sense the environment, Plan the safe path, and Act with its drive motors.',
        steps: [
          '1. Receive Mission: Fleet software assigns a task (for example: pick up Rack #14 and bring it to Station 3).',
          '2. Sense: LiDAR, obstacle cameras, wheel encoders, and safety bumpers scan the surrounding floor.',
          '3. Plan: Onboard navigation compares sensor data with the warehouse map and chooses a collision-free route.',
          '4. Act: Drive motors move the robot smoothly while safety circuits monitor speed and stopping distance.',
        ],
        keyPoints: [
          'Sense → Plan → Act runs continuously during movement.',
          'Safety sensors can override normal motion at any instant to stop the robot.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l6',
        title: '6. Basic Warehouse Workflow with AMRs',
        durationMin: 2,
        summary:
          'Understanding the full end-to-end warehouse flow helps L1 operators spot bottlenecks early.',
        steps: [
          'Step 1 – Inbound Receiving: Goods arrive, are scanned into the WMS (Warehouse Management System), and placed on racks or totes.',
          'Step 2 – Put-Away: AMRs move loaded racks/totes into optimal storage slots.',
          'Step 3 – Order Picking: When customer orders arrive, AMRs bring the exact rack/tote to a pick station.',
          'Step 4 – Packing & Sortation: Operators pack orders; sortation AMRs route parcels to the right carrier lane.',
          'Step 5 – Dispatch & Charging: Completed orders leave via outbound docks while low-battery AMRs auto-dock to charge.',
        ],
        keyPoints: [
          'WMS manages inventory orders; Fleet Management Software coordinates the robots.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm1-l7',
        title: '7. Introduction to GreyOrange Ranger™ AMR & GreyMatter™',
        durationMin: 3,
        summary:
          'GreyOrange builds AI-driven warehouse fulfillment systems combining its GreyMatter™ orchestration software with the Ranger™ series of Autonomous Mobile Robots.',
        steps: [
          'GreyMatter™ (Software Brain): GreyOrange’s AI-powered fulfillment orchestration platform that coordinates inventory flow, human stations, and robot fleets in real time.',
          'Ranger™ GTP (Goods-to-Person): Intelligent AMRs that transport Mobile Stock Units (MSUs) directly to human operators for put-away, storage, replenishment, and picking.',
          'Ranger™ MoveSmart: Autonomous mobile sortation robots that move parcels between induction and dispatch touchpoints without fixed rigid conveyors.',
          'Ranger™ Assist: Collaborative picking AMRs that guide and support operators in person-to-goods fulfillment aisles.',
          'Validation Note: Specific payload ratings, button layouts, and maintenance intervals vary by Ranger model — always confirm exact details in your site’s official GreyOrange operator manual.',
        ],
        keyPoints: [
          'GreyMatter™ = AI fulfillment orchestration software.',
          'Ranger™ family = GTP, MoveSmart, Assist, and IL/TTP intralogistics AMRs.',
          'Watch the official GreyOrange Ranger GTP intro video embedded in this module.',
        ],
        guidanceNote: 'greyorange-verified',
      },
    ],
    activityTitle: 'AMR vs AGV Sorter & Warehouse Workflow Builder',
    activityDescription:
      'Sort real warehouse features into AMR vs AGV, then put the 5 warehouse workflow stages in the correct order.',
    scenario: {
      title: 'Peak-Season Aisle Blockage',
      situation:
        'During a busy sale day, a forklift accidentally leaves an empty wooden pallet in Aisle B. Two robots approach Aisle B — one is an older tape-guided AGV and one is a map-based AMR.',
      question: 'What is the expected behavior of the AMR compared to the AGV?',
      options: [
        {
          label: 'The AMR detects the pallet, stops safely, and reroutes via an open aisle if allowed by the warehouse map; the AGV stops on its tape and waits for human clearance.',
          isCorrect: true,
          feedback: 'Correct! AMRs use onboard sensors and digital maps to detect obstacles and reroute safely, whereas fixed-track AGVs cannot leave their tape.',
        },
        {
          label: 'The AMR pushes the wooden pallet out of the aisle to keep moving.',
          isCorrect: false,
          feedback: 'Incorrect and unsafe! Industrial AMRs must NEVER push obstacles — they must slow down, stop, or reroute safely.',
        },
        {
          label: 'Both robots immediately shut down permanently and require L2 software reinstallation.',
          isCorrect: false,
          feedback: 'Incorrect. Detecting an obstacle is normal daily operation, not a software crash.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm1-kc',
      prompt: 'Which system acts as the AI fulfillment orchestration "brain" for GreyOrange Ranger™ AMRs?',
      options: ['GreyMatter™', 'Magnetic Floor Tape', 'Manual Barcode Gun', 'Static Roller Conveyor'],
      correctIndex: 0,
      explanation: 'GreyMatter™ is GreyOrange’s AI-powered orchestration software that coordinates inventory, workstations, and Ranger AMR fleets.',
    },
    quiz: [
      {
        id: 'm1-q1',
        prompt: 'What does AMR stand for in warehouse automation?',
        options: [
          'Autonomous Mobile Robot',
          'Automated Manual Rack',
          'Active Motor Relay',
          'Assisted Mechanical Rail',
        ],
        correctIndex: 0,
        explanation: 'AMR stands for Autonomous Mobile Robot.',
      },
      {
        id: 'm1-q2',
        prompt: 'What is the main difference between an AGV and an AMR?',
        options: [
          'An AGV follows fixed floor guides (tape/wires), while an AMR navigates dynamically using sensors and digital maps.',
          'An AGV does not have wheels, while an AMR does.',
          'An AMR can only move outdoors, while an AGV works indoors.',
          'An AGV carries no battery.',
        ],
        correctIndex: 0,
        explanation: 'AGVs rely on fixed physical tracks, whereas AMRs navigate autonomously using maps and onboard sensors.',
      },
      {
        id: 'm1-q3',
        prompt: 'In a Goods-to-Person (GTP) workflow, what does the AMR do?',
        options: [
          'Brings storage racks or totes directly to the human operator at a workstation.',
          'Replaces the warehouse roof lighting.',
          'Requires operators to walk across every aisle to collect items.',
          'Only sweeps the warehouse floor.',
        ],
        correctIndex: 0,
        explanation: 'Goods-to-Person (GTP) AMRs bring inventory racks (such as Mobile Stock Units) directly to operators at stations.',
      },
      {
        id: 'm1-q4',
        prompt: 'Which three-step loop describes how an AMR operates continuously?',
        options: ['Sense → Plan → Act', 'Tape → Push → Stop', 'Charge → Unplug → Sleep', 'Print → Scan → Drop'],
        correctIndex: 0,
        explanation: 'An AMR senses its environment, plans a safe collision-free route, and acts using its drive motors.',
      },
      {
        id: 'm1-q5',
        prompt: 'Which GreyOrange Ranger robot is designed to move parcels between touchpoints for autonomous sortation?',
        options: ['Ranger™ MoveSmart', 'Manual Pallet Jack', 'Fixed Overhead Crane', 'Desktop Printer'],
        correctIndex: 0,
        explanation: 'GreyOrange Ranger™ MoveSmart is designed for autonomous mobile sortation and smart material flow.',
      },
    ],
  },

  // =========================================================================
  // MODULE 02 – AMR Hardware & Components
  // =========================================================================
  {
    id: 2,
    code: 'MOD-02',
    title: 'AMR Hardware & Key Components',
    shortTitle: 'Hardware & Parts',
    estimatedMinutes: 22,
    intro:
      'Before operating any AMR, an L1 operator must recognize its major external parts and understand what each part does. Note: exact sensor locations and panel layouts vary by robot model — always check your site OEM manual.',
    guidanceLabel: 'Generic Industrial AMR Hardware Guidance (Verify Model-Specific Layout in OEM Manual)',
    diagramType: 'hardware',
    objectives: [
      'Identify the main structural, mobility, safety, and power components of an industrial AMR.',
      'Explain the purpose of LiDAR, obstacle cameras, safety bumpers, and Emergency Stop buttons.',
      'Recognize battery charging contacts and operator status indicators.',
    ],
    lessons: [
      {
        id: 'm2-l1',
        title: '1. Robot Chassis and Body',
        durationMin: 3,
        summary:
          'The chassis is the strong metal frame that supports the payload, protects internal electronics, and holds all wheels, motors, and sensors.',
        steps: [
          'Outer Covers: Protect sensitive circuit boards and wiring from dust, light bumps, and warehouse debris.',
          'Top Deck / Lift Platform: Supports totes, conveyors, or lifting mechanisms for Mobile Stock Units (depends on AMR model).',
          'Never stand on, sit on, or ride an AMR chassis.',
        ],
        keyPoints: [
          'Report bent covers, loose panels, or exposed wires immediately.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l2',
        title: '2. Drive Wheels and Caster Wheels',
        durationMin: 3,
        summary:
          'AMRs usually use powered drive wheels for movement and steering, supported by free-spinning caster wheels for balance.',
        steps: [
          'Drive Wheels: Powered by electric motors with wheel encoders that measure distance traveled.',
          'Caster Wheels: Swivel freely to stabilize the heavy load during turns.',
          'Floor Debris Risk: Plastic shrink-wrap, zip ties, and strapping bands wrap tightly around axles and cause motor overload.',
        ],
        keyPoints: [
          'Check wheels daily for cracks, flat spots, and tangled shrink-wrap.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l3',
        title: '3. Safety LiDAR Sensors',
        durationMin: 3,
        summary:
          'LiDAR (Light Detection and Ranging) sends out safe laser pulses to measure distances and detect obstacles and warehouse walls.',
        steps: [
          'Safety LiDAR scans a wide horizontal plane near floor level to detect feet, pallets, and walls.',
          'It supports both safety stopping zones and map localization.',
          'A dirty, scratched, or sticker-covered LiDAR window can cause false stops or blind spots.',
        ],
        keyPoints: [
          'Never place stickers, tape, or hanging tags over a LiDAR lens.',
          'Clean lenses only with an approved clean microfiber cloth.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l4',
        title: '4. Cameras and 3D Obstacle Sensors',
        durationMin: 3,
        summary:
          'Many industrial AMRs combine LiDAR with 3D depth cameras, floor barcode cameras, or ultrasonic sensors.',
        steps: [
          '3D / Depth Cameras: Help detect overhanging obstacles (like forklift forks or shelf edges) above the LiDAR scan plane.',
          'Downward Cameras (model-dependent): Read floor fiducial / QR markers for precision docking.',
          'Keep all optical windows clean and unobstructed.',
        ],
        keyPoints: [
          'Cameras detect hazards that a flat 2D laser plane might miss.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l5',
        title: '5. Emergency Stop (E-Stop) Button',
        durationMin: 3,
        summary:
          'The bright red mushroom-shaped E-Stop button immediately cuts drive motor power and engages mechanical brakes in an emergency.',
        steps: [
          'Pressing E-Stop halts robot motion immediately via hardwired safety circuits.',
          'Use E-Stop whenever there is risk to a person, collision danger, smoke, or uncontrolled motion.',
          'Never use E-Stop as a normal daily pause button unless instructed by SOP.',
          'To reset after hazard clearance, twist/pull the button (per OEM design) and follow official recovery steps.',
        ],
        keyPoints: [
          'Always know the exact E-Stop locations on your robot model before starting a shift.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l6',
        title: '6. Safety Bumper and Contact Sensors',
        durationMin: 2,
        summary:
          'The pressure-sensitive bumper strip around the robot base is a last-line physical safety switch.',
        steps: [
          'If the AMR touches any object, the bumper compresses and triggers an immediate safety stop.',
          'If a bumper stays stuck or dented, the robot will refuse to move until inspected.',
        ],
        keyPoints: [
          'Never kick or step on the safety bumper.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l7',
        title: '7. Battery Pack and Charging Contacts',
        durationMin: 3,
        summary:
          'Industrial AMRs run on high-capacity rechargeable batteries (commonly Lithium-ion / LFP) with protected charging pads or ports.',
        steps: [
          'Charging Contacts: Metal pads on the side, front, or rear that connect automatically to a charging station.',
          'Never touch charging contacts with bare hands, wet rags, or metal tools.',
          'Exact battery voltage, charging current, and swap rules must be verified in your OEM manual.',
        ],
        keyPoints: [
          'Report unusual battery heat, swelling, or chemical smell immediately and evacuate the zone.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm2-l8',
        title: '8. Display Screen and Status LED Indicators',
        durationMin: 2,
        summary:
          'Status LED strips and onboard screens tell nearby humans what the AMR is doing right now.',
        steps: [
          'Typical Generic LED Meanings (confirm exact colors in your OEM manual): Solid/Breathing Green or Blue = Normal Auto Operation; Flashing Amber/Yellow = Caution, turning, or low battery; Solid/Flashing Red = E-Stop active or fault.',
          'Audio cues (beeps or melodies) warn pedestrians when the robot starts moving or backs up.',
        ],
        keyPoints: [
          'Always check your facility’s official LED color chart because indicator patterns differ between vendors.',
        ],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Clickable AMR Hardware Diagram & Component Matcher',
    activityDescription:
      'Click every hotspot on the interactive AMR diagram to inspect its function, then complete the component matching challenge.',
    scenario: {
      title: 'Plastic Wrap on the Drive Wheel',
      situation:
        'While walking past an AMR staging lane, you notice a long strip of clear plastic stretch-wrap wrapped tightly around the robot’s left drive wheel and hanging across the front LiDAR window.',
      question: 'What is the safest L1 operator action?',
      options: [
        {
          label: 'Ensure the robot is safely stopped/powered off (or E-Stopped per site LOTO/SOP), clear loose wrap carefully without touching live contacts, wipe the LiDAR with a clean microfiber cloth, or escalate if wrap is jammed inside the motor hub.',
          isCorrect: true,
          feedback: 'Correct! Never reach near moving wheels. Stop/isolate the robot first, keep the LiDAR clean, and escalate to L2 if debris is jammed internally.',
        },
        {
          label: 'Grab and pull the plastic wrap while the robot is still driving slowly.',
          isCorrect: false,
          feedback: 'Dangerous! Never put your hands near moving wheels or under a live AMR.',
        },
        {
          label: 'Leave it alone because the wheel motor will burn off the plastic.',
          isCorrect: false,
          feedback: 'Incorrect. Debris blocks the LiDAR and overheats or damages the drive motor.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm2-kc',
      prompt: 'Why should you NEVER stick a barcode label or tape over the AMR LiDAR glass window?',
      options: [
        'It blocks laser beams, causing false stops or dangerous blind spots.',
        'It makes the battery charge too fast.',
        'It changes the warehouse Wi-Fi password.',
        'It increases top speed beyond limits.',
      ],
      correctIndex: 0,
      explanation: 'Any tape, label, or dirt on the LiDAR lens blocks safety laser beams and disrupts navigation and obstacle detection.',
    },
    quiz: [
      {
        id: 'm2-q1',
        prompt: 'What is the primary purpose of the red Emergency Stop (E-Stop) button?',
        options: [
          'Immediately cut drive power and halt the robot in an emergency.',
          'Increase robot speed during peak hours.',
          'Connect the robot to Wi-Fi.',
          'Clean the LiDAR lens automatically.',
        ],
        correctIndex: 0,
        explanation: 'The E-Stop button triggers a hardwired immediate stop to protect people and equipment.',
        isSafetyCritical: true,
      },
      {
        id: 'm2-q2',
        prompt: 'Which sensor uses safe laser pulses to measure distances and detect floor-level obstacles?',
        options: ['LiDAR sensor', 'Charging contact pad', 'Caster wheel', 'Chassis cover'],
        correctIndex: 0,
        explanation: 'LiDAR (Light Detection and Ranging) uses laser pulses to scan distances and obstacles.',
      },
      {
        id: 'm2-q3',
        prompt: 'What happens if the pressure-sensitive safety bumper hits an object?',
        options: [
          'It compresses and immediately triggers a safety stop.',
          'It speeds up to push the object away.',
          'It turns off the warehouse lights.',
          'Nothing happens until the battery runs out.',
        ],
        correctIndex: 0,
        explanation: 'The safety bumper acts as a physical contact switch that triggers an immediate stop.',
      },
      {
        id: 'm2-q4',
        prompt: 'Why are 3D/depth cameras often used alongside 2D LiDAR on AMRs?',
        options: [
          'To detect overhanging obstacles (like shelf edges or forklift forks) above the flat laser plane.',
          'To replace the drive motors.',
          'To weigh the robot battery.',
          'To print shipping labels.',
        ],
        correctIndex: 0,
        explanation: '3D cameras see obstacles above or below the flat horizontal LiDAR scan line.',
      },
      {
        id: 'm2-q5',
        prompt: 'How should an operator clean a dusty LiDAR or camera lens?',
        options: [
          'With an approved clean, dry or lightly dampened microfiber cloth after safely stopping the robot.',
          'By scraping it with a metal box cutter.',
          'By spraying pressurized water directly into the chassis.',
          'By wiping it with a greasy shop rag while the robot is moving.',
        ],
        correctIndex: 0,
        explanation: 'Always stop the robot safely first and wipe optical windows gently with an approved clean microfiber cloth.',
      },
    ],
  },

  // =========================================================================
  // MODULE 03 – Safety & Precautions (MANDATORY SAFETY CHECKPOINT)
  // =========================================================================
  {
    id: 3,
    code: 'MOD-03',
    title: 'Industrial AMR Safety & Precautions',
    shortTitle: 'Safety & E-Stop',
    estimatedMinutes: 25,
    safetyMandatory: true,
    intro:
      'SAFETY FIRST. This is a mandatory safety-critical module. Every L1 operator must pass the safety checkpoint in this module before practical certification can be granted. Follow industrial standards (such as ISO 3691-4 / ANSI R15.08 principles) and your facility’s exact safety SOP.',
    guidanceLabel: 'Mandatory Safety-Critical Module · Generic Industrial AMR Safety Standards',
    diagramType: 'safety-zones',
    objectives: [
      'Identify Warning Zones and Protective Stop Zones around a moving AMR.',
      'Execute the Emergency Stop procedure safely and accurately.',
      'Follow pedestrian walkway, restricted robot zone, and safe distance rules.',
      'Report near-misses, hazards, and incidents immediately.',
    ],
    lessons: [
      {
        id: 'm3-l1',
        title: '1. Industrial AMR Safety Fundamentals',
        durationMin: 3,
        summary:
          'Even though AMRs have smart sensors, a loaded robot can weigh hundreds of kilograms. Human awareness and discipline are always the #1 safety layer.',
        steps: [
          'Always wear required warehouse PPE: safety shoes (steel/composite toe), high-visibility vest, and any site-mandated gear.',
          'Never assume an AMR can stop instantaneously on a wet, dusty, or oily floor.',
          'Never modify, cover, or disable any safety sensor or interlock.',
        ],
        keyPoints: [
          'PPE + alertness + sensor integrity keep everyone safe.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l2',
        title: '2. Dynamic Safety Zones (Warning vs Protective Stop)',
        durationMin: 3,
        summary:
          'AMRs project invisible safety fields around themselves using safety-rated LiDAR scanners.',
        steps: [
          'Outer Warning Zone (Yellow): When a person or object enters this outer field, the AMR slows down and emits an alert.',
          'Inner Protective Stop Zone (Red): If an object enters this close zone, the safety circuit immediately engages brakes to halt the robot.',
          'Zone size changes dynamically with speed — faster robots need longer stopping distances.',
        ],
        keyPoints: [
          'Never test a robot’s safety zone by deliberately stepping in front of it.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l3',
        title: '3. Emergency Stop (E-Stop) Procedure',
        durationMin: 4,
        summary:
          'Knowing when and how to use the E-Stop prevents serious injuries and property damage.',
        steps: [
          'Step 1 – Recognize Emergency: Person in danger, unstable falling load, collision risk, smoke/sparks, or unexpected high-speed motion.',
          'Step 2 – Activate E-Stop: Firmly press the nearest red E-Stop button (on the robot if safe to reach, or the zone wall E-Stop button).',
          'Step 3 – Secure the Area: Keep co-workers clear of the stopped robot and load.',
          'Step 4 – Notify Supervisor / L2: Report why E-Stop was pressed. NEVER reset an E-Stop until the root cause is inspected and cleared.',
        ],
        keyPoints: [
          'When in doubt about safety, press the zone or robot E-Stop first — ask questions after everyone is safe.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l4',
        title: '4. Pedestrian Safety Around AMRs',
        durationMin: 3,
        summary:
          'Clear separation between people and moving robots prevents collisions.',
        steps: [
          'Always walk inside marked green/yellow pedestrian walkways.',
          'Look both ways at blind corners and aisle intersections before crossing.',
          'Never walk behind a reversing AMR or squeeze between a robot and a fixed wall/rack (pinch point hazard).',
          'Do not look down at your phone while walking near AMR lanes.',
        ],
        keyPoints: [
          'Watch out for pinch points between robots and walls or racks.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l5',
        title: '5. Warehouse Hazard Identification',
        durationMin: 3,
        summary:
          'L1 operators are the eyes of the warehouse floor and must spot hazards early.',
        steps: [
          'Floor Hazards: Water/oil spills (cause wheel slip), loose cardboard, shrink-wrap, broken pallet wood.',
          'Load Hazards: Leaning cartons, overhanging boxes, overloaded racks exceeding weight limits.',
          'Visibility Hazards: Dim lighting, damaged floor markers, blocked safety mirrors.',
        ],
        keyPoints: [
          'A small wet spill can double a heavy robot’s stopping distance.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l6',
        title: '6. Restricted Robot Zones (AMR-Only Grids)',
        durationMin: 3,
        summary:
          'In high-density Goods-to-Person farms, robots move rapidly inside fenced or laser-curtain-protected zones.',
        steps: [
          'NEVER step inside a restricted AMR-only zone while robots are active.',
          'Entry is allowed ONLY to authorized personnel using official gate interlocks / Lockout-Tagout (LOTO) or verified zone-pause procedures.',
          'Never reach over safety fencing to grab a dropped item.',
        ],
        keyPoints: [
          'Crossing into an active AMR-only zone without stopping the zone is a severe safety violation.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l7',
        title: '7. Safe Operating Distances',
        durationMin: 3,
        summary:
          'Always give moving AMRs plenty of clearance so neither humans nor robots are surprised.',
        steps: [
          'Maintain at least 1.5 to 2.0 meters (or your site’s specified safe distance) from moving AMRs in shared aisles.',
          'Keep extra clearance around turning corners because wide racks swing out wider than the robot chassis.',
          'Wait until a robot comes to a complete stop and displays docked/ready status before picking items.',
        ],
        keyPoints: [
          'Remember rack swing radius during turns.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm3-l8',
        title: '8. Accident, Near-Miss & Incident Reporting',
        durationMin: 3,
        summary:
          'Every near-miss is a free warning that helps prevent a future injury.',
        steps: [
          'If an accident occurs: Stop the robot/zone, check for injuries, call site First Aid / Emergency response immediately.',
          'Do not disturb the scene or reset the robot until Safety/Supervisor authorizes it.',
          'Log all near-misses (e.g., dropped carton, sudden swerve, floor slip) with exact time, Robot ID, and zone location.',
        ],
        keyPoints: [
          'Prompt near-miss reporting saves lives and improves warehouse safety.',
        ],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Interactive Safety Zone & Emergency Decision Simulator',
    activityDescription:
      'Classify Safe vs Unsafe warehouse actions and pass the Mandatory Safety Checkpoint decisions.',
    scenario: {
      title: 'Dropped Box Inside an Active AMR-Only Grid',
      situation:
        'A small box falls off a rack inside the fenced AMR-only robot zone while 12 robots are actively moving nearby. It is only 1 meter inside the safety gate.',
      question: 'What MUST you do?',
      options: [
        {
          label: 'Do NOT step inside or reach over the fence. Trigger the official zone pause/interlock procedure, verify all robots in the zone are stopped, and retrieve the box only when authorized and safe.',
          isCorrect: true,
          feedback: 'Correct! Never enter or reach into an active robot grid, even for "just one second." Always pause/interlock the zone first.',
        },
        {
          label: 'Quickly run in for 2 seconds while the nearest robot is 5 meters away.',
          isCorrect: false,
          feedback: 'CRITICAL SAFETY VIOLATION! Robots can change speed or turn unexpectedly. Never enter an active AMR zone.',
        },
        {
          label: 'Use a broom handle to poke the box while standing outside the fence.',
          isCorrect: false,
          feedback: 'Unsafe! Extending objects into an active robot zone can cause collisions, toppled racks, or injury.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm3-kc',
      prompt: 'MANDATORY SAFETY CHECK: You see smoke coming from an AMR battery bay near Aisle 4. What is your FIRST action?',
      options: [
        'Keep clear, press the nearest zone/emergency stop (if safely reachable without risk), alert Safety/Fire response immediately, and evacuate the area.',
        'Pour a bucket of drinking water directly into the battery pack.',
        'Push the smoking robot into the charging station.',
        'Ignore it until the shift ends.',
      ],
      correctIndex: 0,
      explanation: 'Battery thermal events are dangerous. Never pour plain water on live electrical/lithium equipment; trigger emergency response and evacuate per site fire SOP.',
      isSafetyCritical: true,
    },
    quiz: [
      {
        id: 'm3-q1',
        prompt: 'What happens when a person enters an AMR’s inner Protective Stop Zone?',
        options: [
          'The safety circuit immediately commands the robot to stop.',
          'The robot speeds up to pass the person quickly.',
          'The robot turns off its lights.',
          'Nothing happens.',
        ],
        correctIndex: 0,
        explanation: 'The inner Protective Stop Zone triggers an immediate safety stop.',
        isSafetyCritical: true,
      },
      {
        id: 'm3-q2',
        prompt: 'When is it acceptable to step inside a fenced AMR-only operating zone?',
        options: [
          'Only after following official zone stop/interlock/LOTO procedures and confirming robots are safely halted.',
          'Whenever you are wearing running shoes.',
          'Whenever the nearest robot looks far away.',
          'Anytime during night shift.',
        ],
        correctIndex: 0,
        explanation: 'Entry into an AMR-only zone requires official zone pause/interlock verification.',
        isSafetyCritical: true,
      },
      {
        id: 'm3-q3',
        prompt: 'Before resetting an activated E-Stop button, what MUST be done first?',
        options: [
          'Inspect the area and verify that the hazard or root cause is completely cleared.',
          'Immediately twist it back without looking around.',
          'Ask a random visitor to push the robot.',
          'Unplug the LiDAR sensor.',
        ],
        correctIndex: 0,
        explanation: 'Never reset an E-Stop before confirming the area is completely clear and the hazard is resolved.',
        isSafetyCritical: true,
      },
      {
        id: 'm3-q4',
        prompt: 'Why is standing between a moving AMR and a solid warehouse wall dangerous?',
        options: [
          'It creates a severe crush / pinch point hazard.',
          'It blocks the Wi-Fi antenna.',
          'It drains the robot battery.',
          'It makes the floor cleaner.',
        ],
        correctIndex: 0,
        explanation: 'Standing between a heavy robot and a fixed wall or rack creates a crush/pinch point.',
        isSafetyCritical: true,
      },
      {
        id: 'm3-q5',
        prompt: 'If a minor near-miss happens (for example, a box slips off a rack without hitting anyone), what should the operator do?',
        options: [
          'Report the near-miss immediately with time, Robot ID, and location per site SOP.',
          'Hide the box and say nothing.',
          'Disable the robot audio alarm.',
          'Wait until next month.',
        ],
        correctIndex: 0,
        explanation: 'Reporting near-misses allows safety teams to fix root causes before an actual injury happens.',
      },
    ],
  },

  // =========================================================================
  // MODULE 04 – AMR Operation
  // =========================================================================
  {
    id: 4,
    code: 'MOD-04',
    title: 'AMR Daily Operation Procedures',
    shortTitle: 'AMR Operation',
    estimatedMinutes: 20,
    intro:
      'In this module, you will learn the safe step-by-step procedures for powering an AMR ON and OFF, reading robot statuses, switching operating modes, handling loads safely, and parking at the end of a shift.',
    guidanceLabel: 'Generic Industrial AMR Operation Guidance (Confirm Exact Controls in Site OEM Manual)',
    diagramType: 'operation-modes',
    objectives: [
      'Follow the correct Power ON and Power OFF sequences.',
      'Distinguish between Auto, Manual/Maintenance, Charging, and Fault modes.',
      'Apply safe loading, unloading, and shift-end parking practices.',
    ],
    lessons: [
      {
        id: 'm4-l1',
        title: '1. Power ON Procedure',
        durationMin: 3,
        summary:
          'Starting an AMR requires a quick safety check before energizing the drive system.',
        steps: [
          '1. Inspect the area around the robot — confirm no tools, debris, or people are in the safety zone.',
          '2. Verify E-Stop buttons are in the released (normal) state.',
          '3. Turn the main power switch / key switch ON (exact control varies by OEM model).',
          '4. Wait for boot-up self-test to finish (sensors, brakes, and Wi-Fi link initialize).',
          '5. Confirm the robot appears "Online / Ready" on its screen or fleet dashboard.',
        ],
        keyPoints: [
          'Never stand directly in front of an AMR while powering it ON.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l2',
        title: '2. Power OFF Procedure',
        durationMin: 3,
        summary:
          'Always shut down an AMR gracefully so onboard software saves logs cleanly.',
        steps: [
          '1. Complete or cancel any active mission via the fleet console.',
          '2. Confirm the robot is parked in a designated safe parking or maintenance bay (never mid-aisle).',
          '3. Ensure the robot is unloaded if required by site SOP.',
          '4. Follow the official software shutdown command before turning off the main power switch.',
        ],
        keyPoints: [
          'Do not cut main power mid-mission unless there is an emergency.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l3',
        title: '3. Understanding Robot Statuses',
        durationMin: 3,
        summary:
          'Knowing what each status means lets you act quickly without guessing.',
        steps: [
          'Idle / Ready: Healthy, online, and waiting for a mission.',
          'Active / In Mission: Currently transporting or navigating to a waypoint.',
          'Charging / Docked: Connected to a charger replenishing battery.',
          'Paused / Waiting: Temporarily paused by an operator, traffic control, or obstacle.',
          'Error / E-Stop: Stopped due to safety stop or technical fault — needs L1 check or L2 escalation.',
        ],
        keyPoints: [
          'Always read both the physical LED status and the dashboard status together.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l4',
        title: '4. Operating Modes (Auto vs Manual/Service)',
        durationMin: 3,
        summary:
          'Industrial AMRs support strictly separated modes for normal work and manual movement.',
        steps: [
          'Auto Mode: Normal warehouse operation controlled by the fleet system with full autonomous navigation.',
          'Manual / Pendant Mode (Authorized Personnel Only): Slow-speed direct control using a joystick/pendant or manual release for recovery or maintenance.',
          'Maintenance / Out-of-Service Mode: Robot is locked out of fleet dispatch while technicians inspect it.',
        ],
        keyPoints: [
          'Never switch an AMR into Manual mode unless you are trained and authorized to do so.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l5',
        title: '5. Starting and Stopping Operations Safely',
        durationMin: 3,
        summary:
          'Use normal software Pause/Resume controls for routine workflow stops — reserve E-Stop for emergencies.',
        steps: [
          'To Start: Verify station clearance, set robot to Auto/Ready, and release it to the fleet queue.',
          'To Pause Normally: Use the fleet dashboard Pause button or station Hold control so the robot decelerates smoothly.',
          'To Resume: Confirm the aisle and station are clear before resuming.',
        ],
        keyPoints: [
          'Smooth software pauses reduce mechanical wear on brakes and gears.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l6',
        title: '6. Safe Loading and Unloading',
        durationMin: 3,
        summary:
          'Poorly stacked loads can fall off during turns or trigger overhang sensor stops.',
        steps: [
          'Wait until the AMR is completely stopped and locked at the station before touching the load.',
          'Center heavy items low and evenly — never exceed the rated payload weight.',
          'Ensure no straps, flaps, or box corners hang outside the rack or tote footprint.',
          'Confirm task completion on the workstation screen before releasing the robot.',
        ],
        keyPoints: [
          'Balanced, centered loads = smooth movement and zero spills.',
        ],
        guidanceNote: 'generic',
      },
      {
        id: 'm4-l7',
        title: '7. End-of-Shift Parking and Shutdown',
        durationMin: 2,
        summary:
          'Proper end-of-shift parking ensures the next shift starts on time with charged robots.',
        steps: [
          'Send robots with low battery to designated charging bays.',
          'Park remaining robots in marked staging zones — never blocking fire exits, fire extinguishers, or walkways.',
          'Log any open alerts or physical issues in the shift handover report.',
        ],
        keyPoints: [
          'Never park an AMR in front of an emergency exit or fire equipment.',
        ],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Virtual AMR Startup Checklist & Step Sequencer',
    activityDescription:
      'Complete the pre-startup checklist on the virtual AMR console and arrange the Power ON procedure in the exact safe order.',
    scenario: {
      title: 'Overhanging Carton at Pick Station 2',
      situation:
        'An operator loads a wide cardboard box onto a tote AMR, leaving 12 cm sticking out over the left edge. The robot is about to be released into a narrow aisle.',
      question: 'What should you do before releasing the AMR?',
      options: [
        {
          label: 'Stop the release, re-pack or center the item properly within the legal load footprint and weight limit, then release the robot.',
          isCorrect: true,
          feedback: 'Correct! Overhanging loads can collide with racks, fall off during turns, or trip safety scanners.',
        },
        {
          label: 'Release the robot anyway because the aisle looks wide enough.',
          isCorrect: false,
          feedback: 'Incorrect! Overhanging items frequently hit racks or nearby workers at corners.',
        },
        {
          label: 'Press the E-Stop and walk away without fixing the load.',
          isCorrect: false,
          feedback: 'Incorrect. Simply hold/pause the release and fix the load safely.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm4-kc',
      prompt: 'When you need to temporarily hold an AMR for a normal station check (no emergency), which control should you use?',
      options: [
        'The normal Pause / Hold control on the workstation or fleet dashboard',
        'Kick the front safety bumper',
        'Pull the battery cables out immediately',
        'Place a pallet directly in its path',
      ],
      correctIndex: 0,
      explanation: 'Routine stops should use normal Pause/Hold controls so the robot slows down smoothly; E-Stop is reserved for emergencies.',
    },
    quiz: [
      {
        id: 'm4-q1',
        prompt: 'What should you check FIRST before powering ON an AMR?',
        options: [
          'Confirm the area around the robot is clear of people, debris, and tools, and E-Stop is released.',
          'Load the heaviest pallet onto the robot while it is still OFF.',
          'Tape over the front cameras.',
          'Disconnect the charging station breaker.',
        ],
        correctIndex: 0,
        explanation: 'Always check surroundings and E-Stop status before powering ON.',
      },
      {
        id: 'm4-q2',
        prompt: 'What is the safest way to load heavy boxes onto an AMR rack or deck?',
        options: [
          'Place heavy items low, centered, within the footprint, and under the rated weight limit.',
          'Stack heavy boxes on the very top corner.',
          'Let box flaps hang over the LiDAR window.',
          'Load items while the robot is still rolling into the station.',
        ],
        correctIndex: 0,
        explanation: 'Low, centered, balanced loads prevent tipping and sensor obstruction.',
      },
      {
        id: 'm4-q3',
        prompt: 'Where should AMRs NEVER be parked at the end of a shift?',
        options: [
          'In front of fire exits, emergency equipment, or pedestrian walkways.',
          'Inside designated charging bays.',
          'Inside marked AMR staging lanes.',
          'In an authorized maintenance bay.',
        ],
        correctIndex: 0,
        explanation: 'Emergency exits, fire equipment, and walkways must remain 100% clear at all times.',
        isSafetyCritical: true,
      },
      {
        id: 'm4-q4',
        prompt: 'Which operating mode allows the fleet management system to dispatch missions automatically?',
        options: ['Auto Mode', 'Maintenance Lockout Mode', 'Powered OFF Mode', 'Shipping Mode'],
        correctIndex: 0,
        explanation: 'Auto Mode enables normal autonomous fleet dispatch.',
      },
      {
        id: 'm4-q5',
        prompt: 'Before turning OFF the main power switch for routine shutdown, what should you do?',
        options: [
          'Complete/cancel active missions, park safely, and run the official software shutdown procedure.',
          'Cut the switch while the robot is moving at full speed.',
          'Leave the robot in the middle of a main intersection.',
          'Unplug the Wi-Fi router.',
        ],
        correctIndex: 0,
        explanation: 'Graceful shutdown protects onboard software and avoids blocking warehouse aisles.',
      },
    ],
  },

  // =========================================================================
  // MODULE 05 – Navigation & Movement
  // =========================================================================
  {
    id: 5,
    code: 'MOD-05',
    title: 'AMR Navigation, Mapping & Localization',
    shortTitle: 'Navigation & Map',
    estimatedMinutes: 22,
    intro:
      'How does an AMR know exactly where it is inside a giant warehouse? In this module, you will learn how mapping, LiDAR localization, waypoints, obstacle avoidance, and docking work — and what to do when localization fails.',
    guidanceLabel: 'Generic Industrial AMR Navigation Guidance',
    diagramType: 'navigation-lidar',
    objectives: [
      'Explain how AMRs build maps and localize themselves using LiDAR and floor markers.',
      'Understand waypoints, one-way lanes, and keep-out zones.',
      'Recognize how AMRs detect and avoid obstacles and dock precisely.',
      'Identify localization failure symptoms and safe L1 recovery steps.',
    ],
    lessons: [
      {
        id: 'm5-l1',
        title: '1. Autonomous Navigation Basics',
        durationMin: 2,
        summary:
          'Autonomous navigation answers three questions: "Where am I?", "Where am I going?", and "How do I get there safely?"',
        steps: [
          'Global Planner: Computes the overall route from start to destination using the warehouse map.',
          'Local Planner: Adjusts steering and speed second-by-second to avoid sudden obstacles.',
        ],
        keyPoints: ['Global Planner = overall map path; Local Planner = real-time obstacle avoidance.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l2',
        title: '2. LiDAR-Based Navigation',
        durationMin: 3,
        summary:
          'The robot matches live LiDAR laser scans of permanent walls, columns, and racks against its stored digital map.',
        steps: [
          'Permanent structures (pillars, concrete walls, fixed racking) act as reliable landmarks.',
          'If too many temporary pallets block permanent walls, the robot’s navigation confidence drops.',
        ],
        keyPoints: ['Keep permanent navigation landmarks visible and uncluttered.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l3',
        title: '3. Mapping Concepts (SLAM & Digital Floor Plans)',
        durationMin: 3,
        summary:
          'Before deployment, engineers drive an AMR around the facility to create a 2D/3D digital map (often using SLAM — Simultaneous Localization and Mapping).',
        steps: [
          'Engineers mark drivable aisles, one-way traffic lanes, speed-limit zones, and no-go / keep-out zones.',
          'L1 operators do not edit maps directly — report major layout changes to L2/Site Engineering.',
        ],
        keyPoints: ['Keep-out zones prevent robots from entering offices, stairs, or drop-offs.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l4',
        title: '4. Localization (Knowing Exact Position)',
        durationMin: 3,
        summary:
          'Localization is how the AMR determines its exact X, Y position and heading angle on the map.',
        steps: [
          'Combines wheel odometry (wheel turns), IMU (tilt/turn sensor), LiDAR scan matching, and optional floor QR/fiducial codes.',
          'High localization confidence is required before the robot can pick up racks or dock accurately.',
        ],
        keyPoints: ['Never manually push a powered-ON AMR across the floor — pushing breaks its localization!'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l5',
        title: '5. Waypoints and Routes',
        durationMin: 2,
        summary:
          'Waypoints are named coordinates on the map such as Pick Station 1, Inbound Dock, Charging Bay 2, or Staging Node.',
        steps: [
          'Traffic rules (preferred lanes and intersections) prevent two AMRs from getting stuck nose-to-nose.',
          'Robots request virtual "locks" on intersections through fleet management before crossing.',
        ],
        keyPoints: ['Waypoints keep traffic orderly across large fleets.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l6',
        title: '6. Obstacle Detection',
        durationMin: 2,
        summary:
          'AMRs detect both static obstacles (pallets, carts) and dynamic obstacles (walking operators, forklifts).',
        steps: [
          'When an obstacle appears in the path, the AMR immediately slows down or comes to a controlled stop.',
          'Reflective surfaces (mirrors, shiny shrink-wrap) or glass doors can sometimes confuse optical sensors.',
        ],
        keyPoints: ['Keep aisles free of stray cardboard and shiny plastic film.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l7',
        title: '7. Obstacle Avoidance',
        durationMin: 2,
        summary:
          'If aisle width and traffic rules allow, the AMR calculates a smooth detour around a stationary obstacle.',
        steps: [
          'If the aisle is too narrow to pass safely, the AMR stops, waits, and raises an "Obstacle / Path Blocked" alert on the fleet dashboard.',
          'Operators clear the obstacle safely so the robot can resume automatically.',
        ],
        keyPoints: ['Narrow aisles require human clearance when blocked.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l8',
        title: '8. Precision Docking and Positioning',
        durationMin: 3,
        summary:
          'Docking at a charging station or under a storage rack requires millimeter-level accuracy.',
        steps: [
          'The AMR slows to creep speed and uses docking targets (V-shaped reflectors, QR codes, or AprilTags depending on model).',
          'Damaged or peeled floor QR codes or crooked docking stations will cause docking failures.',
        ],
        keyPoints: ['Report torn floor QR markers or shifted charger bases immediately.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm5-l9',
        title: '9. Localization Failure Scenarios',
        durationMin: 2,
        summary:
          'Localization fails when the robot’s sensors no longer match the stored map.',
        steps: [
          'Common Causes: Someone pushed the robot manually, wheels slipped on a wet floor, floor QR codes are missing, or a huge stack of boxes changed the aisle walls.',
          'L1 Action: Check for floor spills/debris or dirty lenses, check if the robot was moved manually, and follow site relocalization SOP or escalate to L2.',
        ],
        keyPoints: ['If localization fails repeatedly in the same aisle, escalate to L2 to check the map or floor markers.'],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Interactive Warehouse Map & Obstacle Avoidance Simulator',
    activityDescription:
      'Dispatch an AMR across the live warehouse grid, place a dynamic obstacle to watch it reroute around Aisle B, and solve a localization failure scenario.',
    scenario: {
      title: 'Robot Lost Localization Near Dock 3',
      situation:
        'A trainee manually pushed a paused AMR 4 meters out of the way so a hand-truck could pass. When resumed, the robot displays a "Localization Lost" alert and refuses to move.',
      question: 'Why did localization fail and what should the L1 operator do?',
      options: [
        {
          label: 'Manually pushing the robot moved it away from its expected map position. Follow the site relocalization SOP (move to a known marker/home position per manual) or contact L2 support, and remind the team never to push live AMRs.',
          isCorrect: true,
          feedback: 'Correct! Pushing an AMR desynchronizes its map position from wheel odometry. Relocalize per SOP or escalate to L2.',
        },
        {
          label: 'Kick the robot back 4 meters in the opposite direction.',
          isCorrect: false,
          feedback: 'Incorrect and unsafe! Never kick or force-push an industrial robot.',
        },
        {
          label: 'Delete the warehouse map file.',
          isCorrect: false,
          feedback: 'Incorrect! L1 operators must never delete or edit system maps.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm5-kc',
      prompt: 'What happens if an AMR encounters a pallet blocking a narrow aisle where no detour exists?',
      options: [
        'It stops safely before the pallet and raises a Path Blocked / Obstacle alert for operator clearance.',
        'It accelerates to ram through the pallet.',
        'It drives through the warehouse wall.',
        'It automatically formats its hard drive.',
      ],
      correctIndex: 0,
      explanation: 'When no safe detour exists, an AMR stops safely and alerts operators via the fleet dashboard.',
    },
    quiz: [
      {
        id: 'm5-q1',
        prompt: 'What is "localization" in AMR navigation?',
        options: [
          'Determining the robot’s exact position and heading angle on the digital warehouse map.',
          'Translating the user manual into another language.',
          'Locking the warehouse exit doors.',
          'Measuring pallet weight.',
        ],
        correctIndex: 0,
        explanation: 'Localization is the continuous process of knowing exact X, Y position and orientation on the map.',
      },
      {
        id: 'm5-q2',
        prompt: 'Which of the following commonly causes an AMR to lose localization?',
        options: [
          'Manually pushing the robot, wheel slippage on wet floors, or damaged floor markers.',
          'Keeping the LiDAR lens clean.',
          'Following marked walkways.',
          'Charging the battery to 100%.',
        ],
        correctIndex: 0,
        explanation: 'Manual pushing, floor slippage, blocked landmarks, or damaged markers disrupt localization.',
      },
      {
        id: 'm5-q3',
        prompt: 'What is a "Keep-Out Zone" on an AMR map?',
        options: [
          'A restricted digital boundary that the AMR is forbidden to enter (such as offices, stairs, or drop-offs).',
          'The charging station parking spot.',
          'The fastest highway lane for robots.',
          'A battery storage cabinet.',
        ],
        correctIndex: 0,
        explanation: 'Keep-out zones keep AMRs away from hazards and non-robot areas.',
      },
      {
        id: 'm5-q4',
        prompt: 'Why must floor QR codes or docking reflectors be kept clean and intact?',
        options: [
          'AMRs rely on them for millimeter-accurate docking at stations and chargers.',
          'They decorate the warehouse floor.',
          'They boost overhead lighting.',
          'They cool the robot wheels.',
        ],
        correctIndex: 0,
        explanation: 'Damaged or dirty floor/docking markers cause docking errors.',
      },
      {
        id: 'm5-q5',
        prompt: 'What does SLAM stand for in robotics mapping?',
        options: [
          'Simultaneous Localization and Mapping',
          'Static Line Automated Motor',
          'Standard Loading Area Marker',
          'Safety Laser Alarm Module',
        ],
        correctIndex: 0,
        explanation: 'SLAM stands for Simultaneous Localization and Mapping.',
      },
    ],
  },
];
