import type { CourseModule } from '../types';

export const MODULES_6_10: CourseModule[] = [
  // =========================================================================
  // MODULE 06 – Fleet Management System (FMS)
  // =========================================================================
  {
    id: 6,
    code: 'MOD-06',
    title: 'Fleet Management System (FMS) Monitoring',
    shortTitle: 'Fleet Management',
    estimatedMinutes: 20,
    intro:
      'When dozens or hundreds of AMRs work together in one warehouse, a Fleet Management System (FMS) coordinates them all. In this module, you will learn how to read a generic fleet dashboard, monitor robot statuses, track missions, and handle alerts. Note: Our practice dashboard is a generic training simulator — not an actual GreyOrange software screenshot.',
    guidanceLabel: 'Generic Simulated Fleet Management Training (Not an Actual Vendor UI)',
    diagramType: 'fleet-arch',
    objectives: [
      'Explain the role of a Fleet Management System in multi-robot operations.',
      'Monitor robot availability, mission status, and battery levels on a dashboard.',
      'Interpret active alerts and prioritize operator response correctly.',
    ],
    lessons: [
      {
        id: 'm6-l1',
        title: '1. Introduction to Fleet Management System (FMS)',
        durationMin: 3,
        summary:
          'The FMS is the traffic controller and dispatcher that connects your Warehouse Management System (WMS) to every AMR on the floor.',
        steps: [
          'Receives order tasks from the WMS.',
          'Selects the closest available AMR with sufficient battery.',
          'Manages intersection traffic so robots do not deadlock.',
          'Logs health telemetry, alerts, and performance metrics.',
        ],
        keyPoints: ['FMS = traffic control + task dispatcher + health monitor for the entire fleet.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l2',
        title: '2. Dashboard Overview',
        durationMin: 3,
        summary:
          'Most industrial fleet dashboards display four main panels: Live Floor Map, Fleet Status Summary, Active Mission Queue, and Alerts Panel.',
        steps: [
          'Fleet Summary KPIs: Total robots, Active, Idle, Charging, and Offline/Fault counts.',
          'Live Map View: Shows real-time robot icons, routes, and blocked aisles.',
          'Alerts Ticker: Highlights urgent safety stops, low batteries, and stuck robots.',
        ],
        keyPoints: ['Always check the Alerts panel first at the start of every shift.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l3',
        title: '3. Robot Status Monitoring',
        durationMin: 2,
        summary:
          'Operators watch status badges to spot robots that need attention.',
        steps: [
          'Running / In Mission: Executing a pick, put-away, or transport task.',
          'Idle / Available: Healthy and ready for dispatch.',
          'Charging: Docked at a charging bay.',
          'Blocked / Waiting: Stopped by an obstacle or traffic congestion.',
          'Fault / E-Stop / Offline: Cannot accept jobs — requires L1 inspection or L2 escalation.',
        ],
        keyPoints: ['An "Offline" robot means Wi-Fi/network communication was lost or power was shut off.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l4',
        title: '4. Task and Mission Status',
        durationMin: 3,
        summary:
          'Every warehouse job flows through clear mission states.',
        steps: [
          'Queued / Pending: Waiting for an available robot.',
          'Assigned: Assigned to a specific Robot ID.',
          'In Progress: Robot is traveling to pickup or drop-off station.',
          'Completed: Goods arrived and station confirmed completion.',
          'Failed / Aborted: Mission could not finish (blocked path, battery critical, or hardware fault).',
        ],
        keyPoints: ['Check why a mission failed before blindly re-queuing it on another robot.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l5',
        title: '5. Fleet Battery Monitoring',
        durationMin: 2,
        summary:
          'Watching fleet-wide battery levels prevents sudden mid-aisle shutdowns during peak hours.',
        steps: [
          'Healthy fleets stagger charging so enough robots stay available during peak shipping waves.',
          'If multiple robots drop to critical battery at once, check whether a charging station is offline or blocked.',
        ],
        keyPoints: ['A blocked charger causes a ripple effect of low-battery alerts across the whole fleet.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l6',
        title: '6. Job Allocation Overview',
        durationMin: 2,
        summary:
          'The FMS automatically chooses the best robot based on distance, battery level, payload compatibility, and traffic load.',
        steps: [
          'Operators generally let auto-allocation run — manual overrides are used only for exceptions or maintenance.',
        ],
        keyPoints: ['Trust automated job allocation unless a station supervisor directs a manual priority change.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l7',
        title: '7. Robot Availability & Out-of-Service Tagging',
        durationMin: 2,
        summary:
          'When an AMR needs inspection or repair, mark it Out-of-Service in the FMS so it does not receive new missions.',
        steps: [
          'Set robot status to Maintenance / Disabled in FMS.',
          'Move or park the robot in the designated maintenance bay and apply physical Out-of-Service tag.',
        ],
        keyPoints: ['Always use BOTH digital FMS lockout and physical tagging for faulty robots.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm6-l8',
        title: '8. Alerts, Notifications & Triage Priority',
        durationMin: 3,
        summary:
          'Not every alert has the same urgency. L1 operators must triage alerts in the right order.',
        steps: [
          'Priority 1 (Critical / Red): E-Stop activated, collision/bumper trigger, thermal/battery alarm — respond immediately.',
          'Priority 2 (Warning / Amber): Path blocked > 2 minutes, docking failed, low battery not charging.',
          'Priority 3 (Info / Blue): Routine mission delay, scheduled charging started.',
        ],
        keyPoints: ['Always respond to Critical Safety alerts before routine operational notices.'],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Simulated Fleet Management Dashboard Lab',
    activityDescription:
      'Monitor 6 simulated warehouse AMRs (clearly labeled training simulation), identify fault/blocked/low-battery robots, and triage active alerts.',
    scenario: {
      title: 'Three Alerts Arrive at the Same Time',
      situation:
        'On the fleet dashboard you see: (A) AMR-04 completed a routine charge to 100%, (B) AMR-02 triggered an E-Stop in Aisle C, and (C) AMR-06 is idle waiting for a task.',
      question: 'Which robot requires your immediate first attention?',
      options: [
        {
          label: 'AMR-02 (E-Stop activated in Aisle C) — check for human safety/hazards immediately.',
          isCorrect: true,
          feedback: 'Correct! Any E-Stop or safety fault is Priority 1 and must always be investigated first.',
        },
        {
          label: 'AMR-04 because it reached 100% battery.',
          isCorrect: false,
          feedback: 'Incorrect. Reaching 100% battery is normal healthy operation.',
        },
        {
          label: 'AMR-06 because it is idle.',
          isCorrect: false,
          feedback: 'Incorrect. Idle simply means available for the next job.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm6-kc',
      prompt: 'Before removing a damaged AMR from the floor for inspection, what should you do on the Fleet Management System?',
      options: [
        'Mark the robot Out-of-Service / Disabled in FMS so it is not assigned new missions.',
        'Assign it 5 urgent missions first.',
        'Ignore the FMS and turn off the entire warehouse network.',
        'Delete all other robots from the dashboard.',
      ],
      correctIndex: 0,
      explanation: 'Marking the robot Out-of-Service in FMS prevents new missions from being dispatched to a faulty unit.',
    },
    quiz: [
      {
        id: 'm6-q1',
        prompt: 'What is the main role of a Fleet Management System (FMS)?',
        options: [
          'Coordinate task dispatch, traffic control, battery monitoring, and alerts across all AMRs.',
          'Manually steer every robot with a handheld steering wheel.',
          'Manufacture lithium batteries.',
          'Print employee payroll slips.',
        ],
        correctIndex: 0,
        explanation: 'The FMS orchestrates missions, traffic, charging, and health telemetry for the entire AMR fleet.',
      },
      {
        id: 'm6-q2',
        prompt: 'What does an "Offline" robot status on the fleet dashboard usually indicate?',
        options: [
          'The robot lost Wi-Fi/network communication or is powered OFF.',
          'The robot just finished a mission normally.',
          'The robot is moving at top speed.',
          'The battery is fully charged and healthy.',
        ],
        correctIndex: 0,
        explanation: 'Offline means the FMS is no longer receiving telemetry heartbeats from the robot.',
      },
      {
        id: 'm6-q3',
        prompt: 'Which alert should an L1 operator handle FIRST?',
        options: [
          'Critical Red Alert: E-Stop / Bumper Contact in an active aisle.',
          'Info Notice: Robot completed routine charging.',
          'Info Notice: Robot entered Idle mode.',
          'Weekly summary report ready.',
        ],
        correctIndex: 0,
        explanation: 'Safety and E-Stop alerts always take top priority.',
        isSafetyCritical: true,
      },
      {
        id: 'm6-q4',
        prompt: 'If 4 robots show low-battery warnings at the same time, what should an operator check on the floor?',
        options: [
          'Check whether the charging station bay is blocked, powered off, or showing a fault.',
          'Turn off the warehouse air conditioning.',
          'Remove the batteries from all idle robots.',
          'Ignore it until all 4 shut down.',
        ],
        correctIndex: 0,
        explanation: 'A blocked or unpowered charger quickly creates multiple low-battery alerts across the fleet.',
      },
      {
        id: 'm6-q5',
        prompt: 'How does the FMS typically prevent two AMRs from colliding at a busy intersection?',
        options: [
          'Through virtual traffic control rules and intersection path locking.',
          'By asking operators to wave flags at every intersection.',
          'By turning off one robot’s LiDAR.',
          'By letting both robots enter at full speed.',
        ],
        correctIndex: 0,
        explanation: 'FMS traffic management coordinates right-of-way and intersection reservations.',
      },
    ],
  },

  // =========================================================================
  // MODULE 07 – Battery & Charging Management
  // =========================================================================
  {
    id: 7,
    code: 'MOD-07',
    title: 'Battery & Charging Management',
    shortTitle: 'Battery & Charging',
    estimatedMinutes: 20,
    intro:
      'Safe battery and charging operations keep your AMR fleet productive and protect your facility from electrical and thermal hazards. Note: Exact charge thresholds and voltage limits vary by robot model — always follow your OEM manual.',
    guidanceLabel: 'Generic Industrial AMR Battery Safety Guidance (Verify Exact Specs in OEM Manual)',
    diagramType: 'charging-cycle',
    objectives: [
      'Understand industrial AMR battery fundamentals and opportunity charging.',
      'Operate automatic and supported manual charging procedures safely.',
      'Respond properly to low-battery warnings and charging failures.',
      'Identify unsafe charging practices and thermal hazards immediately.',
    ],
    lessons: [
      {
        id: 'm7-l1',
        title: '1. Industrial AMR Battery Fundamentals',
        durationMin: 3,
        summary:
          'Modern AMRs commonly use Lithium-ion (such as LiFePO4 / LFP) battery packs managed by an internal Battery Management System (BMS).',
        steps: [
          'The BMS monitors cell temperature, voltage, and current to prevent overcharging or deep discharge.',
          'Never let an AMR sit completely dead (0%) for long periods — deep discharge can permanently damage battery cells.',
        ],
        keyPoints: ['BMS protects the battery; operators protect the charger area and follow SOPs.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l2',
        title: '2. Charging Station Introduction',
        durationMin: 2,
        summary:
          'Charging stations convert facility AC power into regulated DC power safely delivered only after the AMR docks and handshakes.',
        steps: [
          'Keep at least 1 meter clearance around every charging station — never store cardboard or flammable materials near chargers.',
          'Check charger status LEDs and power cables visually during daily rounds.',
        ],
        keyPoints: ['Keep charging bays clean, dry, and free of cardboard or flammable items.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l3',
        title: '3. Automatic / Opportunity Charging',
        durationMin: 3,
        summary:
          'Most industrial AMRs use automatic opportunity charging — taking short top-up charges during quiet gaps or whenever battery reaches the configured low threshold.',
        steps: [
          'FMS sends the robot to an open charging station automatically.',
          'The AMR aligns with the docking marker, engages contacts, verifies communication handshake, and begins charging.',
          'Once charged to the target level, the AMR undocks and returns to service automatically.',
        ],
        keyPoints: ['Opportunity charging allows 24/7 multi-shift operation without manual battery swaps.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l4',
        title: '4. Manual Charging (Where Supported by OEM)',
        durationMin: 3,
        summary:
          'If a robot shuts down from critical battery or needs maintenance charging, some models support manual plug-in charging.',
        steps: [
          'ONLY use the official OEM-approved charger matched to that exact robot model.',
          'Ensure hands, floor, and plugs are completely dry before connecting.',
          'Never use damaged cables, adapters, or non-OEM chargers.',
        ],
        keyPoints: ['Wrong charger voltage/chemistry can cause severe fire hazards.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l5',
        title: '5. Monitoring Battery Percentage',
        durationMin: 2,
        summary:
          'Operators monitor battery percentage on both the fleet dashboard and the robot’s onboard display.',
        steps: [
          'Healthy Operating Band (typical generic example): 30%–100% (check your site’s exact FMS thresholds).',
          'Auto-Charge Trigger (typical generic example): ~20%–30%.',
          'Critical Shutdown Level (typical generic example): <10%–15% — robot stops accepting jobs to protect cells.',
        ],
        keyPoints: ['Exact percentages are site-configurable; verify your site FMS rules.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l6',
        title: '6. Handling Low Battery Alerts',
        durationMin: 2,
        summary:
          'Act quickly when a robot shows a low-battery warning and is NOT heading to a charger.',
        steps: [
          'Check if the robot is stuck behind an obstacle or paused.',
          'Check if all charging bays are occupied or blocked.',
          'Clear obstacles or dispatch the robot to a free charger before it reaches critical shutdown.',
        ],
        keyPoints: ['Preventing a 0% dead battery saves 30+ minutes of manual recovery work.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l7',
        title: '7. Charging Safety Precautions',
        durationMin: 3,
        summary:
          'Electrical and thermal safety rules are non-negotiable around charging stations.',
        steps: [
          'NEVER touch live charging contacts with hands, rings, jewelry, or metal tools.',
          'NEVER operate a charger with frayed cables, cracked plugs, or standing water nearby.',
          'NEVER attempt to open a sealed battery pack — that is strictly L2/OEM work.',
          'If you notice burning smell, hissing, swelling, or smoke: stop charging via main disconnect (if safe), alert Fire/Safety, and evacuate.',
        ],
        keyPoints: ['Dry hands, intact cables, zero flammables, never open battery enclosures.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm7-l8',
        title: '8. Common Charging Failure Scenarios',
        durationMin: 2,
        summary:
          'When an AMR docks but fails to charge, L1 operators check simple external causes first.',
        steps: [
          'Scenario A – Misaligned Docking: Dirty/torn floor marker or obstacle pushing robot off-center.',
          'Scenario B – Charger Unpowered: Wall breaker tripped or charger E-Stop pressed.',
          'Scenario C – Dirty Contacts / Faulty Charger: Escalate to L2 Technician if power is ON and alignment looks normal.',
        ],
        keyPoints: ['Check power, obstacles, and alignment — escalate internal electrical faults to L2.'],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Battery Charging Simulator & Safe Practice Check',
    activityDescription:
      'Guide an AMR safely through a low-battery docking and charging sequence, and flag unsafe charging habits.',
    scenario: {
      title: 'Cardboard Stacked Against Charging Station 3',
      situation:
        'You see empty flattened cardboard boxes leaning directly against Charging Station 3 while an AMR is actively charging and feeling warm.',
      question: 'What should you do?',
      options: [
        {
          label: 'Immediately remove all cardboard and flammable clutter from the charging zone to maintain safe clearance and airflow, and remind staff to keep charger bays clear.',
          isCorrect: true,
          feedback: 'Correct! Flammable materials like cardboard must NEVER be stored near active electrical charging stations.',
        },
        {
          label: 'Leave the cardboard there until the end of the week.',
          isCorrect: false,
          feedback: 'Unsafe! Cardboard near electrical chargers is a major fire hazard.',
        },
        {
          label: 'Spray water onto the charger to cool it down.',
          isCorrect: false,
          feedback: 'Extremely dangerous! Never use water near live electrical charging equipment.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm7-kc',
      prompt: 'Which charging practice is STRICTLY FORBIDDEN for an L1 operator?',
      options: [
        'Opening the sealed AMR battery pack or using a non-OEM charger cable.',
        'Checking that the charger bay floor is dry and clear.',
        'Monitoring battery percentage on the fleet dashboard.',
        'Reporting a damaged power cable to L2 maintenance.',
      ],
      correctIndex: 0,
      explanation: 'L1 operators must never open battery enclosures or use unapproved chargers.',
      isSafetyCritical: true,
    },
    quiz: [
      {
        id: 'm7-q1',
        prompt: 'What is "opportunity charging" in an AMR warehouse?',
        options: [
          'Robots automatically take short top-up charges between jobs or at low thresholds to run continuously.',
          'Operators replace the battery with AA batteries.',
          'Charging only once per month.',
          'Charging robots outside in the rain.',
        ],
        correctIndex: 0,
        explanation: 'Opportunity charging keeps fleets running smoothly across shifts with automatic top-ups.',
      },
      {
        id: 'm7-q2',
        prompt: 'What must be kept completely away from AMR charging stations?',
        options: [
          'Cardboard, shrink-wrap, water/liquids, and metal tools.',
          'Clean warehouse floors.',
          'Docking alignment markers.',
          'Safety signage.',
        ],
        correctIndex: 0,
        explanation: 'Flammables, liquids, and conductive metal objects create fire and shock hazards near chargers.',
        isSafetyCritical: true,
      },
      {
        id: 'm7-q3',
        prompt: 'Why should an AMR battery NOT be left at 0% (deep discharge) for long periods?',
        options: [
          'Deep discharge can permanently damage lithium battery cells and require L2 recovery.',
          'It makes the robot drive faster.',
          'It upgrades the firmware automatically.',
          'It cleans the wheels.',
        ],
        correctIndex: 0,
        explanation: 'Deeply discharged lithium cells degrade permanently and may lock out the BMS.',
      },
      {
        id: 'm7-q4',
        prompt: 'An AMR docks at Charger 2, but battery percentage is not increasing. What is an appropriate L1 check?',
        options: [
          'Check if the charger station power LED is ON, inspect for floor obstacles blocking full alignment, and escalate to L2 if it still fails to charge.',
          'Scrape the live charging pads with a metal screwdriver.',
          'Open the charger electrical cabinet and rewire the breaker.',
          'Bypass the BMS fuse with wire.',
        ],
        correctIndex: 0,
        explanation: 'L1 operators perform visual external checks only and escalate electrical faults to L2.',
        isSafetyCritical: true,
      },
      {
        id: 'm7-q5',
        prompt: 'What protects lithium battery cells internally from overcharging or overheating?',
        options: [
          'The Battery Management System (BMS)',
          'The plastic caster wheel',
          'The warehouse Wi-Fi router',
          'The shipping barcode printer',
        ],
        correctIndex: 0,
        explanation: 'The internal BMS monitors temperature, voltage, and current to safeguard the battery.',
      },
    ],
  },

  // =========================================================================
  // MODULE 08 – Basic Troubleshooting (L1 vs L2 Escalation)
  // =========================================================================
  {
    id: 8,
    code: 'MOD-08',
    title: 'Basic L1 Troubleshooting & L2 Escalation',
    shortTitle: 'Troubleshooting',
    estimatedMinutes: 25,
    intro:
      'Great L1 operators solve simple floor issues quickly AND know exactly when to stop and call L2 Technical Support. Important: Never invent error codes or attempt unauthorized repairs — always look up model-specific codes in your site’s official OEM documentation.',
    guidanceLabel: 'Generic L1 Troubleshooting Framework (Verify Exact Error Codes in Official OEM Manual)',
    diagramType: 'escalation-l1-l2',
    objectives: [
      'Diagnose common L1 floor issues: obstacles, E-Stop, low battery, stuck robots, and docking errors.',
      'Understand how to look up official OEM error codes without guessing.',
      'Draw a clear boundary between L1 Operator actions and L2 Technical Support escalation.',
    ],
    lessons: [
      {
        id: 'm8-l1',
        title: '1. Robot Not Moving (First Checks)',
        durationMin: 3,
        summary:
          'When an AMR stops moving, check the 5 most common L1 causes in order before escalating.',
        steps: [
          '1. Check E-Stop: Is the red E-Stop button pressed?',
          '2. Check Safety Zone / Bumper: Is an obstacle, debris, or hanging plastic blocking the LiDAR or pressing the bumper?',
          '3. Check FMS Status: Is the robot Paused, Idle (no mission), or waiting for traffic?',
          '4. Check Battery: Is battery critically low?',
          '5. Check Onboard Error Message: Read the exact message/code on screen and consult the site SOP.',
        ],
        keyPoints: ['90% of routine stops are E-Stop, obstacle/debris, pause state, or low battery.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l2',
        title: '2. Obstacle Detected Alerts',
        durationMin: 2,
        summary:
          'An Obstacle Detected alert means the safety sensors are doing their job.',
        steps: [
          'Look around the robot for boxes, pallets, people, or hanging load straps.',
          'Inspect the LiDAR lens for dust, stickers, or stray plastic film.',
          'Once cleared safely, confirm the robot resumes smoothly.',
        ],
        keyPoints: ['If the aisle is 100% clear and lens is clean, yet Obstacle Detected stays active, escalate to L2 (possible sensor misalignment).'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l3',
        title: '3. Emergency Stop Activated Recovery',
        durationMin: 3,
        summary:
          'Recovering from an E-Stop requires verifying safety first.',
        steps: [
          'Ask why E-Stop was pressed and check the entire area around the robot.',
          'Confirm no person, fallen item, or physical damage is present.',
          'Release the E-Stop button (twist/pull per OEM design) and press the official Reset/Resume sequence.',
          'If the robot immediately faults again, DO NOT keep resetting — escalate to L2.',
        ],
        keyPoints: ['Never repeatedly reset a faulting robot.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l4',
        title: '4. Low Battery Warning Recovery',
        durationMin: 2,
        summary:
          'Prevent low-battery robots from shutting down in main traffic lanes.',
        steps: [
          'Check FMS to confirm a charging mission is assigned.',
          'Verify the target charging bay is clear and powered ON.',
          'If the robot already shut down at 0%, follow official site towing/recovery SOP or call L2 — do not force-drag locked drive wheels.',
        ],
        keyPoints: ['Dragging a robot with engaged electromagnetic brakes damages gears and motors.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l5',
        title: '5. Robot Stuck or Blocked (Traffic Deadlock)',
        durationMin: 3,
        summary:
          'Occasionally two robots or a misplaced pallet can block a narrow aisle.',
        steps: [
          'Check for physical obstructions first and clear them safely.',
          'Check the FMS map for traffic congestion or a paused robot ahead.',
          'Use approved FMS reroute/cancel-mission tools or escalate to L2 if a software deadlock persists.',
        ],
        keyPoints: ['Fix the lead blocked robot first — the queue behind it will clear automatically.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l6',
        title: '6. Communication / Wi-Fi Errors',
        durationMin: 3,
        summary:
          'AMRs depend on warehouse Wi-Fi to receive missions and report status.',
        steps: [
          'If a single robot goes Offline: check if it is powered ON or in a known dead-spot corner.',
          'If MULTIPLE robots go Offline in the same zone simultaneously: suspect a local Wi-Fi Access Point or network outage and escalate to L2/IT immediately.',
        ],
        keyPoints: ['1 robot offline = check robot power/zone; many robots offline = escalate network issue to L2/IT.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l7',
        title: '7. Charging Failure Troubleshooting',
        durationMin: 2,
        summary:
          'Isolate whether the issue is the robot or the charging station.',
        steps: [
          'Check charger power indicator LED and wall breaker status (visual only).',
          'Check docking alignment and floor marker condition.',
          'If another healthy robot also fails to charge at that same bay, tag the charging station Out-of-Service and call L2.',
        ],
        keyPoints: ['Testing with a second healthy robot helps tell a bad charger apart from a bad robot.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l8',
        title: '8. Understanding Error Codes Safely (No Guessing!)',
        durationMin: 3,
        summary:
          'Every AMR manufacturer uses its own official error code catalog. Never guess or memorize unverified codes.',
        steps: [
          'Record the EXACT error code, screen text, Robot ID, timestamp, and location.',
          'Look up that exact code in your site’s verified OEM Troubleshooting Manual.',
          'Follow only L1-approved actions listed for that code; escalate all other codes to L2 with a clear photo of the screen.',
        ],
        keyPoints: ['Exact Robot ID + exact error code + photo = 5x faster L2 resolution.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm8-l9',
        title: '9. L1 Operator vs L2 Technical Support Escalation',
        durationMin: 4,
        summary:
          'Knowing your L1 boundary protects both your safety and the robot’s warranty.',
        steps: [
          'L1 Operator Scope (Allowed): Visual checks, clearing floor obstacles, cleaning external optical lenses with microfiber, resetting cleared E-Stops, checking FMS pause/battery status, tagging Out-of-Service, and logging tickets.',
          'L2 Technical Support Scope (MUST Escalate): Opening chassis covers, electrical/wiring repair, battery pack replacement, motor/wheel hardware repair, firmware updates, map edits, repeated unknown error codes, or safety-sensor calibration.',
        ],
        keyPoints: ['Rule of Thumb: If it needs a screwdriver, laptop diagnostic tool, or opening covers — it is L2!'],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Interactive Troubleshooting Decision Tree & L1 vs L2 Sorter',
    activityDescription:
      'Step through a real branching fault simulator and classify 8 warehouse issues into L1 Self-Resolve vs L2 Immediate Escalation.',
    scenario: {
      title: 'Repeated Motor Fault After Reset',
      situation:
        'AMR-09 stops in Aisle 2 showing a drive fault alert. You confirm the aisle is completely clear and wheels look clean, reset once per SOP, and the exact same drive fault returns immediately with a loud clicking sound.',
      question: 'What is the correct L1 action?',
      options: [
        {
          label: 'Stop resetting immediately, mark AMR-09 Out-of-Service in FMS, place a physical Out-of-Service tag, and escalate to L2 Technical Support with Robot ID, exact error text, and description of the clicking sound.',
          isCorrect: true,
          feedback: 'Correct! Repeated faults with mechanical noise indicate an internal hardware issue that requires L2 repair.',
        },
        {
          label: 'Unscrew the side cover and try to tighten the motor bolts yourself.',
          isCorrect: false,
          feedback: 'Outside L1 scope! Opening robot covers or touching internal mechanics is strictly L2/Maintenance work.',
        },
        {
          label: 'Keep resetting it 10 times until it starts moving.',
          isCorrect: false,
          feedback: 'Incorrect! Repeatedly resetting a mechanical fault can cause severe motor damage or safety risks.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm8-kc',
      prompt: 'Which of the following tasks MUST be escalated to L2 Technical Support?',
      options: [
        'Opening the robot cover to inspect wiring, calibrating LiDAR, or updating robot firmware.',
        'Clearing a stray cardboard box from the aisle.',
        'Wiping dust off an external LiDAR glass window with a microfiber cloth.',
        'Noting a robot’s battery percentage on the dashboard.',
      ],
      correctIndex: 0,
      explanation: 'Any internal hardware access, sensor calibration, electrical work, or firmware change is strictly L2 scope.',
    },
    quiz: [
      {
        id: 'm8-q1',
        prompt: 'If 8 AMRs in Zone B suddenly go "Offline" on the dashboard at the exact same second, what is the most likely cause?',
        options: [
          'A local Wi-Fi Access Point or warehouse network issue — escalate to L2/IT.',
          'All 8 robots broke their caster wheels simultaneously.',
          'All 8 E-Stops were pressed by dust.',
          'Normal charging behavior.',
        ],
        correctIndex: 0,
        explanation: 'Simultaneous offline alerts in one zone strongly point to a Wi-Fi/network outage.',
      },
      {
        id: 'm8-q2',
        prompt: 'What information should an L1 operator include when raising an L2 escalation ticket?',
        options: [
          'Robot ID, exact error code/message, location/zone, timestamp, and what L1 checks were already done.',
          'Just write "robot broken" with no Robot ID.',
          'Guess a random error number from memory.',
          'Wait 3 days before writing anything down.',
        ],
        correctIndex: 0,
        explanation: 'Clear, factual details let L2 diagnose and fix the robot much faster.',
      },
      {
        id: 'm8-q3',
        prompt: 'What should you NEVER do to a powered-OFF AMR whose electromagnetic brakes are engaged?',
        options: [
          'Force-drag or push it across the floor without following official brake-release / towing SOP.',
          'Tag it Out-of-Service.',
          'Take a photo of the screen error.',
          'Report it to L2 support.',
        ],
        correctIndex: 0,
        explanation: 'Forcing locked wheels damages motors, gearboxes, and brakes.',
      },
      {
        id: 'm8-q4',
        prompt: 'An AMR shows "Obstacle Detected" even though the aisle is completely empty and the LiDAR glass is clean. What should you do?',
        options: [
          'Mark the robot Out-of-Service and escalate to L2 (possible sensor calibration or internal fault).',
          'Put dark tape over the LiDAR so it stops complaining.',
          'Kick the bumper hard.',
          'Ignore safety and push it manually.',
        ],
        correctIndex: 0,
        explanation: 'Phantom obstacle alerts on a clean sensor require L2 calibration/diagnostics.',
      },
      {
        id: 'm8-q5',
        prompt: 'What is the simplest rule to tell L1 work apart from L2 work?',
        options: [
          'L1 handles safe external checks, clearing aisles, and dashboard monitoring; anything needing tools, opening covers, electrical work, or software/map edits is L2.',
          'L1 operators repair circuit boards while L2 operators sweep floors.',
          'There is no difference between L1 and L2.',
          'L1 operators edit the safety firmware.',
        ],
        correctIndex: 0,
        explanation: 'Respecting L1 vs L2 boundaries keeps operators safe and robots reliable.',
      },
    ],
  },

  // =========================================================================
  // MODULE 09 – Daily Inspection & Basic Maintenance
  // =========================================================================
  {
    id: 9,
    code: 'MOD-09',
    title: 'Daily Inspection & Basic L1 Maintenance',
    shortTitle: 'Inspection & Care',
    estimatedMinutes: 20,
    intro:
      'A 3-minute pre-shift inspection prevents hours of unexpected downtime. In this module, you will practice a complete daily visual inspection, safe sensor cleaning, defect spotting, and clear shift handover reporting.',
    guidanceLabel: 'Generic Daily L1 Inspection Guidance (Follow Site-Specific Maintenance Schedule)',
    diagramType: 'inspection-points',
    objectives: [
      'Complete a structured pre-shift visual inspection of chassis, wheels, sensors, battery bay, and chargers.',
      'Clean external optical lenses safely without scratching them.',
      'Spot physical defects early and tag unsafe robots Out-of-Service.',
      'Create a clear shift handover report for the incoming L1 team.',
    ],
    lessons: [
      {
        id: 'm9-l1',
        title: '1. Daily Visual Inspection Routine (Walk-Around)',
        durationMin: 2,
        summary:
          'Perform a quick 360-degree walk-around before starting operations at the start of every shift.',
        steps: [
          'Check overall cleanliness, warning decals, and visible LED indicators.',
          'Verify the robot sits level with no leaking fluids or loose hardware.',
        ],
        keyPoints: ['3 minutes of visual inspection prevents costly breakdowns.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l2',
        title: '2. Wheel and Axle Inspection',
        durationMin: 2,
        summary:
          'Healthy wheels ensure smooth steering, accurate odometry, and safe braking.',
        steps: [
          'Inspect drive wheels and casters for chunks, cracks, flat spots, or excessive wear.',
          'Check axles for wrapped shrink-wrap, tape, string, or wire debris.',
        ],
        keyPoints: ['Worn drive wheels cause localization drift and longer stopping distances.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l3',
        title: '3. Chassis, Top Deck & Bumper Inspection',
        durationMin: 2,
        summary:
          'Confirm structural integrity before carrying heavy warehouse loads.',
        steps: [
          'Check outer covers for cracks, dents, or missing fasteners.',
          'Check the safety bumper strip — make sure it is not dented, torn, or stuck compressed.',
          'Verify lifting deck/pins (if equipped) are clean and undamaged.',
        ],
        keyPoints: ['A torn or stuck safety bumper must be escalated immediately before use.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l4',
        title: '4. Safe Optical Sensor Cleaning',
        durationMin: 3,
        summary:
          'Warehouse dust builds up fast on LiDAR windows and cameras.',
        steps: [
          'Ensure the robot is stopped/paused safely.',
          'Blow away loose grit gently if needed, then wipe with a clean, soft microfiber cloth.',
          'Never use rough paper towels, abrasive chemicals, or heavy solvents that fog plastic lenses.',
        ],
        keyPoints: ['Clean microfiber only — scratched lenses cause permanent blind spots.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l5',
        title: '5. Battery & External Port Inspection',
        durationMin: 2,
        summary:
          'Inspect the exterior of the battery bay and charging contacts visually (never open sealed packs).',
        steps: [
          'Check for unusual odor, heat, discoloration, or damaged charging pads.',
          'Ensure battery compartment latches (if applicable) are properly secured.',
        ],
        keyPoints: ['Report any burnt smell, scorch marks, or swelling immediately as a safety emergency.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l6',
        title: '6. Charging Station Inspection',
        durationMin: 2,
        summary:
          'Healthy chargers are just as important as healthy robots.',
        steps: [
          'Confirm charger base is firmly anchored and aligned with floor docking markers.',
          'Check power cables for cuts, pinch marks, or tripping hazards.',
          'Verify charger status LEDs are normal and the surrounding bay is clean and dry.',
        ],
        keyPoints: ['A loose charger base causes repeated docking failures.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l7',
        title: '7. Identifying Physical Damage & Tag-Out Rules',
        durationMin: 2,
        summary:
          'Know which defects require immediate removal from service.',
        steps: [
          'Immediate Tag-Out Defects: Broken E-Stop, cracked LiDAR glass, torn bumper, exposed wiring, burnt smell, or badly chunked drive wheel.',
          'Action: Mark Out-of-Service in FMS, attach a physical Red Tag, park safely, and notify L2.',
        ],
        keyPoints: ['Never put a robot with a safety defect back into production to "finish one more order."'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l8',
        title: '8. Completing the Daily Maintenance Checklist',
        durationMin: 2,
        summary:
          'Document every check digitally or on the shift sheet — if it is not logged, it cannot be audited.',
        steps: [
          'Record Robot ID, shift date/time, inspector name, Pass/Fail per check item, and any notes.',
        ],
        keyPoints: ['Accurate logs help maintenance teams spot recurring wear patterns.'],
        guidanceNote: 'generic',
      },
      {
        id: 'm9-l9',
        title: '9. Shift Handover Reporting',
        durationMin: 3,
        summary:
          'A clear 2-minute handover prevents the next shift from walking into surprises.',
        steps: [
          'Report: Total active vs Out-of-Service robots, open L2 tickets, blocked/faulty chargers, floor marker damage, and any safety near-misses.',
          'Confirm the incoming L1 operator acknowledges all open items.',
        ],
        keyPoints: ['Good shift handovers keep 24/7 warehouses running smoothly.'],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: 'Digital Pre-Shift Inspection Checklist & Defect Spotter',
    activityDescription:
      'Inspect a virtual AMR to spot 3 hidden defects, complete the digital pre-shift checklist, and generate a sample shift handover report.',
    scenario: {
      title: 'Cracked LiDAR Cover Before Peak Shift',
      situation:
        'During morning inspection, you notice a deep crack across the front LiDAR window of AMR-07. The robot still powers ON and shows Green.',
      question: 'Should you allow AMR-07 to run during the morning shift?',
      options: [
        {
          label: 'No! A cracked LiDAR cover is a safety-critical defect. Tag AMR-07 Out-of-Service in FMS and physically, and escalate to L2 immediately.',
          isCorrect: true,
          feedback: 'Correct! A cracked LiDAR window distorts safety laser beams and can fail to detect a person.',
        },
        {
          label: 'Yes, run it carefully because the LED is still green.',
          isCorrect: false,
          feedback: 'Unsafe! Never operate an AMR with damaged safety sensor hardware.',
        },
        {
          label: 'Put clear packing tape over the crack and release it.',
          isCorrect: false,
          feedback: 'Unsafe! Packing tape reflects laser light and makes the sensor unreliable.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm9-kc',
      prompt: 'Which item MUST be included in an end-of-shift L1 handover report?',
      options: [
        'Active vs Out-of-Service robots, open L2 tickets, faulty chargers, and any safety near-misses.',
        'Only the lunch menu.',
        'Personal opinions without Robot IDs.',
        'Nothing — let the next shift find issues on their own.',
      ],
      correctIndex: 0,
      explanation: 'Clear operational status, open tickets, charger status, and safety events are essential in shift handovers.',
    },
    quiz: [
      {
        id: 'm9-q1',
        prompt: 'Why should paper towels or harsh solvents NOT be used on AMR LiDAR windows?',
        options: [
          'They can scratch or cloud the optical window, weakening obstacle detection.',
          'They make the robot too heavy.',
          'They drain the Wi-Fi signal.',
          'They erase the warehouse floor paint.',
        ],
        correctIndex: 0,
        explanation: 'Always use a clean microfiber cloth so optical windows stay crystal clear.',
      },
      {
        id: 'm9-q2',
        prompt: 'Which defect requires immediate Out-of-Service tagging before use?',
        options: [
          'A cracked LiDAR cover, broken E-Stop button, or exposed electrical wires.',
          'Light dust on the outer plastic cover.',
          'Battery at 85% charge.',
          'Robot parked neatly in a staging bay.',
        ],
        correctIndex: 0,
        explanation: 'Any safety sensor, E-Stop, or electrical integrity defect requires immediate tag-out.',
        isSafetyCritical: true,
      },
      {
        id: 'm9-q3',
        prompt: 'What should you inspect on AMR drive wheels during daily walk-around?',
        options: [
          'Cracks, flat spots, worn tread, and wrapped shrink-wrap or strapping bands.',
          'Only the paint color.',
          'Internal motor circuit boards.',
          'Software source code.',
        ],
        correctIndex: 0,
        explanation: 'Wheel surface damage and wrapped debris directly impact safety and navigation.',
      },
      {
        id: 'm9-q4',
        prompt: 'What should you check on a charging station during daily inspection?',
        options: [
          'Firm mounting, intact cables, clean/dry bay, aligned docking marker, and healthy status LEDs.',
          'Internal high-voltage transformer coils.',
          'Nothing — chargers never need inspection.',
          'Stacking spare cartons around it for insulation.',
        ],
        correctIndex: 0,
        explanation: 'Visual external checks catch cable damage, moisture, and misalignment early.',
      },
      {
        id: 'm9-q5',
        prompt: 'When should daily inspection checklists be completed?',
        options: [
          'At the start of every shift before putting robots into active service.',
          'Once a year only.',
          'Only after an accident occurs.',
          'Never.',
        ],
        correctIndex: 0,
        explanation: 'Pre-shift inspections catch defects before robots enter active lanes.',
      },
    ],
  },

  // =========================================================================
  // MODULE 10 – Final Practical Assessment & Certification
  // =========================================================================
  {
    id: 10,
    code: 'MOD-10',
    title: 'Final Practical Assessment & Certification Readiness',
    shortTitle: 'Practical & Cert',
    estimatedMinutes: 30,
    safetyMandatory: true,
    intro:
      'Congratulations on reaching Module 10! Here you will review all certification requirements, complete the 10 measurable Practical Competency Tasks (including 4 mandatory safety-critical tasks), and unlock the 30-question Final Certification Examination to earn your verifiable AMR L1 Operator Certificate.',
    guidanceLabel: 'Mandatory Practical Safety Gate + 30-Question Final Certification Exam',
    diagramType: 'certification-path',
    objectives: [
      'Demonstrate hands-on readiness across all 10 L1 practical competency tasks.',
      'Pass 100% of mandatory safety-critical practical checks without exception.',
      'Score 80% or higher on the 30-question randomized Final Certification Examination.',
      'Generate and verify your official PDF AMR L1 Operator Certificate with QR code.',
    ],
    lessons: [
      {
        id: 'm10-l1',
        title: '1. Certification Rules & Mandatory Safety Gate',
        durationMin: 3,
        summary:
          'Industrial certification guarantees that an operator can work safely and reliably on a live warehouse floor.',
        steps: [
          'Requirement 1: Complete all 10 course modules (lessons, interactive labs, and module assessments >= 80%).',
          'Requirement 2: Pass the Module 03 Mandatory Safety Checkpoint.',
          'Requirement 3: Complete all 10 Practical Tasks below — failing ANY safety-critical practical task blocks certification regardless of total score.',
          'Requirement 4: Pass the 30-question randomized Final Exam (>= 80%, maximum 3 attempts by default).',
        ],
        keyPoints: [
          'Safety is non-negotiable: a failed safety-critical task prevents certification until corrected and passed.',
          'Once all 4 requirements are met, your unique Certificate ID and A4 PDF certificate unlock automatically.',
        ],
        guidanceNote: 'generic',
      },
    ],
    activityTitle: '10-Task Practical Competency Assessment (Safety Gate)',
    activityDescription:
      'Complete all 10 practical operator tasks below. Tasks marked SAFETY-CRITICAL are mandatory pass items.',
    scenario: {
      title: 'Pre-Certification Safety Readiness Check',
      situation:
        'A trainee scores 93% on the written exam, but fails Practical Task #2 (Safety Zones & Restricted Area Entry) by stepping into an active AMR zone without pausing it.',
      question: 'Should this trainee be issued an AMR L1 Operator Certificate?',
      options: [
        {
          label: 'No. Safety-critical practical tasks are mandatory pass items — certification is blocked regardless of total exam score until safety competency is proven.',
          isCorrect: true,
          feedback: 'Correct! In industrial robotics, safety competence is strictly mandatory.',
        },
        {
          label: 'Yes, because 93% is above 80%.',
          isCorrect: false,
          feedback: 'Incorrect! A high written score never overrides a failed safety-critical practical check.',
        },
      ],
    },
    knowledgeCheck: {
      id: 'm10-kc',
      prompt: 'Which statement accurately describes the AMR L1 certification policy?',
      options: [
        'All 10 modules, all mandatory safety checks, all 10 practical tasks, and the 30-question Final Exam (>= 80%) must be passed.',
        'Certificates are issued automatically upon account registration.',
        'Safety tasks are optional if you pass Module 01.',
        'You can skip the Final Exam completely.',
      ],
      correctIndex: 0,
      explanation: 'Every certification requirement is enforced automatically on the server before issuing a certificate.',
    },
    quiz: [
      {
        id: 'm10-q1',
        prompt: 'What happens if an operator fails a safety-critical practical task?',
        options: [
          'Certification is blocked until the safety-critical task is successfully passed.',
          'The certificate is issued anyway with a warning.',
          'The system ignores practical tasks.',
          'The passing score drops to 40%.',
        ],
        correctIndex: 0,
        explanation: 'Mandatory safety-critical tasks must be passed before any certificate can be issued.',
        isSafetyCritical: true,
      },
      {
        id: 'm10-q2',
        prompt: 'How many randomized questions are in the Final Certification Examination?',
        options: ['30 randomized multiple-choice questions', '3 questions', '5 true/false questions', '100 essay questions'],
        correctIndex: 0,
        explanation: 'The Final Certification Examination consists of 30 randomized multiple-choice questions (default passing score 80%, max 3 attempts).',
      },
      {
        id: 'm10-q3',
        prompt: 'How can a warehouse manager verify the authenticity of an AMR L1 certificate?',
        options: [
          'By scanning the QR code on the PDF certificate or entering its unique Certificate ID on the verification portal.',
          'By guessing the learner’s birthday.',
          'Certificates cannot be verified.',
          'By restarting an AMR.',
        ],
        correctIndex: 0,
        explanation: 'Every certificate has a unique non-duplicate ID and scannable verification QR code showing live Valid/Revoked status.',
      },
      {
        id: 'm10-q4',
        prompt: 'Which standard allows this platform to report learner completions and scores to an external LMS/LRS?',
        options: ['xAPI 1.0.3 (Experience API)', 'HDMI 2.1', 'Bluetooth Audio', 'JPEG'],
        correctIndex: 0,
        explanation: 'xAPI 1.0.3 sends structured Actor–Verb–Object–Result learning statements to any compatible LRS.',
      },
      {
        id: 'm10-q5',
        prompt: 'What should an L1 Certified Operator always consult for model-specific error codes, torque values, or battery voltages?',
        options: [
          'The facility’s official OEM manufacturer manual and site SOP.',
          'Random social media posts.',
          'Personal guesses.',
          'Unverified notes.',
        ],
        correctIndex: 0,
        explanation: 'Always validate model-specific specifications against the official OEM manual.',
      },
    ],
  },
];
