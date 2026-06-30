import { Grievance, AreaStats } from '../types';

// Let's create some helper base64 tiny pixel-perfect representations or simple indicators
// We will use standard mock illustrations/images in the app but these are valid base64 strings 
// that can be sent to Gemini if we want, or processed visually.
// This is a 1x1 transparent GIF base64 string, but in UI we'll render stylized cards.
export const TINY_GREY_GIF = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// We'll define distinct color gradients for visual representations
export const SEED_GRIEVANCES: Grievance[] = [
  {
    id: 'G-2026-101',
    title: 'Crater-sized Pothole near Indiranagar Metro Station',
    description: 'A dangerous pothole has opened up right under the Indiranagar Metro Station on 100 Feet Road. It is almost 1.5 feet deep. Multiple two-wheelers have skidded here during night hours. It is highly hazardous and has been neglected for weeks.',
    category: 'Potholes',
    latitude: 12.9784,
    longitude: 77.6408,
    area: 'Indiranagar',
    reporterName: 'Amit Sharma',
    reporterPhone: '+91 98860 12345',
    reporterEmail: 'amit.sharma@gmail.com',
    beforeImage: 'pothole_indiranagar_before',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    trustScore: 96,
    claimVsImageAnalysis: 'Verified by Gemini Intake: The uploaded photo clearly depicts a severe asphalt road cave-in (pothole) on a major dual carriageway. Metadata and image contents align perfectly with 100 Feet Road, Indiranagar. Trust score high due to clear, close-up visuals with road markings.',
    recommendedSeverity: 'high',
    slaDurationDays: 10,
    daysElapsed: 5,
    isBreached: false,
    currentHandlerLevel: 'ward',
    escalationLogs: [
      {
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Complaint Registered',
        comment: 'Complaint received and verified via Setu AI Agent. Automatically routed to BBMP Ward 80 (Indiranagar) Engineering Cell.',
        handlerName: 'Setu Auto-Route Agent'
      },
      {
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Assigned to Ward Engineer',
        comment: 'Assigned to Ward Assistant Executive Engineer (AEE) Sri. K. Somasekhar for inspection and asphalt patch-work scheduling.',
        handlerName: 'Ward Officer Srinivasa'
      }
    ]
  },
  {
    id: 'G-2026-102',
    title: 'Major Sewage Overflow on Koramangala 4th Block Main Road',
    description: 'The main sewage line is choked and overflowing directly onto the road in Koramangala 4th Block, right in front of the public park. The smell is unbearable, and toxic black water is pooling on the pedestrian pathway. Children and residents cannot walk safely.',
    category: 'Sewage & Drainage',
    latitude: 12.9341,
    longitude: 77.6258,
    area: 'Koramangala',
    reporterName: 'Meera Nair',
    reporterPhone: '+91 94480 98765',
    reporterEmail: 'meera.nair@outlook.com',
    beforeImage: 'sewage_koramangala_before',
    status: 'resolved', // Currently marked "Resolved" by govt, waiting for verification
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    trustScore: 92,
    claimVsImageAnalysis: 'Verified by Gemini Intake: Image confirms raw sewage bubbling out of a manhole cover on a public asphalt road. The black water pool is widespread. Matches description of Koramangala 4th Block park perimeter.',
    recommendedSeverity: 'critical',
    slaDurationDays: 5,
    daysElapsed: 6, // 6 days passed, exceeds 5-day SLA, but resolved on day 5
    isBreached: false,
    currentHandlerLevel: 'zone',
    escalationLogs: [
      {
        timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Complaint Registered',
        comment: 'Urgent Sewage spill recorded. Routed to BWSSB Ward Executive Engineer.',
        handlerName: 'Setu Auto-Route Agent'
      },
      {
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Escalated to Zone Executive',
        comment: 'SLA countdown at 24 hours with zero Ward response. Automatically escalated to BWSSB South Zone Assistant Executive Engineer (AEE).',
        handlerName: 'Setu Escalation Engine'
      },
      {
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'zone',
        action: 'Marked Resolved by Contractor',
        comment: 'BWSSB sewage suction jetting machine deployed. Choke cleared, pathway cleaned and disinfected with bleaching powder. Photo attached as proof.',
        handlerName: 'Contractor S. Rajendran'
      }
    ],
    afterImage: 'sewage_koramangala_after_fake', // This is actually a FAKE fix image (it shows a dry street, but different location or incomplete)
    resolutionVerification: {
      status: 'pending',
      analysisText: 'Government marked this as RESOLVED. Citizen claims the issue is still active and the uploaded government picture is of a different dry street altogether (Fake Fix). Run Gemini Resolution Verification to audit!'
    }
  },
  {
    id: 'G-2026-103',
    title: 'Severe Street Light Outage on Outer Ring Road, Whitefield',
    description: 'A stretch of 5 street lights are completely dead on the Outer Ring Road crossing near Whitefield. At night, this stretch becomes pitch black. It is a major commuter route, and many pedestrians cross here to reach the IT Parks. Major safety concern for women and late-shift workers.',
    category: 'Street Light',
    latitude: 12.9698,
    longitude: 77.7499,
    area: 'Whitefield',
    reporterName: 'Rohan Deshmukh',
    reporterPhone: '+91 97311 22334',
    reporterEmail: 'rohan.d@techcorp.co',
    beforeImage: 'streetlight_whitefield_before',
    status: 'reported', // active and breached SLA
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days ago
    updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    trustScore: 88,
    claimVsImageAnalysis: 'Verified by Gemini Intake: Night photograph showing a completely unlit section of dual-lane highway with silhouettes of high-rise IT buildings. Matches Whitefield ORR layout.',
    recommendedSeverity: 'medium',
    slaDurationDays: 7, // 7 days SLA
    daysElapsed: 12, // 12 days passed! BREACHED!
    isBreached: true,
    currentHandlerLevel: 'commissioner', // Escalated past Ward (day 7) and Zone (day 10) to Commissioner!
    escalationLogs: [
      {
        timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Complaint Registered',
        comment: 'Streetlight outage registered. Assigned to BESCOM Ward 3 Executive.',
        handlerName: 'Setu Auto-Route Agent'
      },
      {
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'zone',
        action: 'Auto-Escalated to Zone Joint Commissioner',
        comment: 'SLA of 7 days breached without action. System escalated complaint to BESCOM Mahadevapura Zone Joint Commissioner.',
        handlerName: 'Setu Escalation Engine'
      },
      {
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'commissioner',
        action: 'Auto-Escalated to BBMP Chief Commissioner',
        comment: 'SLA breach exceeds 5 days at Zone Level. Escalated to BBMP Chief Commissioner Council & BESCOM Managing Director Dashboard for priority compliance.',
        handlerName: 'Setu Escalation Engine'
      }
    ]
  },
  {
    id: 'G-2026-104',
    title: 'Illegal Industrial Garbage Dumping in HSR Layout Sector 3',
    description: 'A commercial truck dumps heavy construction debris and industrial plastic waste at the corner of Sector 3 vacant plots every Tuesday night. The heap has piled up to 6 feet, blocking half the street and attracting wild dogs. Rain is washing this toxic sludge into local storm drains.',
    category: 'Garbage Pile',
    latitude: 12.9115,
    longitude: 77.6385,
    area: 'HSR Layout',
    reporterName: 'Ananya Rao',
    reporterPhone: '+91 91080 34567',
    reporterEmail: 'ananya.rao@outlook.in',
    beforeImage: 'garbage_hsr_before',
    status: 'reported',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    trustScore: 94,
    claimVsImageAnalysis: 'Verified by Gemini Intake: The image captures a large commercial dumping site containing construction rubble, wooden pallets, and blue plastic bags. Located in a residential sector, posing an active biological hazard.',
    recommendedSeverity: 'medium',
    slaDurationDays: 10,
    daysElapsed: 2,
    isBreached: false,
    currentHandlerLevel: 'ward',
    escalationLogs: [
      {
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Complaint Registered',
        comment: 'Garbage dumping complaint registered and routed to BBMP Solid Waste Management (SWM) Officer Ward 174.',
        handlerName: 'Setu Auto-Route Agent'
      }
    ]
  },
  {
    id: 'G-2026-105',
    title: 'Monsoon Waterlogging on Main Junction, Malleshwaram 15th Cross',
    description: 'During every monsoon rain, the entire 15th Cross junction accumulates 2 feet of water because the storm drains are completely choked with leaves and plastic silt. Today, cars are stuck, and water has entered three ground-floor shops.',
    category: 'Waterlogging',
    latitude: 12.9984,
    longitude: 77.5712,
    area: 'Malleshwaram',
    reporterName: 'Gopal S.',
    reporterPhone: '+91 99000 54321',
    reporterEmail: 'gopal.malleshwaram@gmail.com',
    beforeImage: 'waterlogging_malleshwaram_before',
    status: 'verified', // fully resolved and verified!
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    trustScore: 97,
    claimVsImageAnalysis: 'Verified by Gemini Intake: High trust. Image shows auto-rickshaws wading through tire-high brown water at the 15th cross junction. Storm drains are visible but submerged.',
    recommendedSeverity: 'critical',
    slaDurationDays: 3, // urgent waterlogging SLA is 3 days
    daysElapsed: 5, // it took 5 days to solve, breaching ward SLA and solving at Zone
    isBreached: false, // marked resolved now
    currentHandlerLevel: 'zone',
    escalationLogs: [
      {
        timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'ward',
        action: 'Complaint Registered',
        comment: 'Waterlogging recorded. Routed to Storm Water Drain (SWD) Department Ward Engineer.',
        handlerName: 'Setu Auto-Route Agent'
      },
      {
        timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'zone',
        action: 'Escalated to Zone SWD Executive',
        comment: 'SLA of 3 days breached. Escalated to West Zone SWD Superintendent Engineer.',
        handlerName: 'Setu Escalation Engine'
      },
      {
        timestamp: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'zone',
        action: 'Marked Resolved',
        comment: 'Crews deployed with heavy-duty diesel pump. Desilted the catch basins, cleared plastic blockages, and drained the junction. Repaired drain grating.',
        handlerName: 'AEE SWD Sri. Chandrashekar'
      },
      {
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        level: 'zone',
        action: 'Resolution Verified by Citizen',
        comment: 'Gemini Resolution Verification matching successful: After-photo uploaded by reporter confirms the junction is fully dry, gutters are cleared of silt, and water flows freely. Verification check 100% matched.',
        handlerName: 'Gopal S. (via Setu App)'
      }
    ],
    afterImage: 'waterlogging_malleshwaram_after_real',
    resolutionVerification: {
      status: 'verified',
      analysisText: 'Gemini Verified Success: Before and after comparison shows a complete removal of flood waters, full clearing of the curb inlets, and placement of new, unblocked concrete grates. Authentic fix verified.',
      verifiedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      afterImageAnalysis: {
        matchPercentage: 98,
        explanation: 'The after image precisely depicts the Malleshwaram 15th Cross road corner. Silt piles have been removed, drains are dry and operational. Zero trace of flooding or standing debris.',
        isFakeFix: false
      }
    }
  }
];

export const AREA_STATS: AreaStats[] = [
  {
    name: 'Koramangala',
    totalGrievances: 42,
    resolvedGrievances: 34,
    activeGrievances: 8,
    averageResolutionDays: 4.2,
    healthScore: 81,
    keyThreats: ['Blockages in primary SWDs', 'Unregulated restaurant waste disposal']
  },
  {
    name: 'Indiranagar',
    totalGrievances: 56,
    resolvedGrievances: 49,
    activeGrievances: 7,
    averageResolutionDays: 5.8,
    healthScore: 88,
    keyThreats: ['Old underground sewage line collapses', 'Metro pillar water ponding']
  },
  {
    name: 'Whitefield',
    totalGrievances: 89,
    resolvedGrievances: 62,
    activeGrievances: 27,
    averageResolutionDays: 11.5,
    healthScore: 59,
    keyThreats: ['Severe streetlight outages on arterial roads', 'Heavy construction mud sliding into drains']
  },
  {
    name: 'HSR Layout',
    totalGrievances: 31,
    resolvedGrievances: 25,
    activeGrievances: 6,
    averageResolutionDays: 6.1,
    healthScore: 84,
    keyThreats: ['Vacant plot illegal waste dumping', 'Silt buildup in Agara lake inlet channels']
  },
  {
    name: 'Malleshwaram',
    totalGrievances: 28,
    resolvedGrievances: 26,
    activeGrievances: 2,
    averageResolutionDays: 3.1,
    healthScore: 92,
    keyThreats: ['Leaves clogging heritage tree storm drains']
  }
];

export const INITIAL_FORECAST = {
  lastUpdated: new Date().toISOString(),
  overallRisk: 'medium' as const,
  monsoonIntensity: 'Moderate Monsoon Rains Expected (50-70mm over next 48 hrs)',
  sectors: [
    {
      sector: 'Koramangala 4th Block',
      riskLevel: 'high' as const,
      probability: 85,
      description: 'Choked storm sewers and heavy monsoon forecast will lead to high flooding risk at the 80 Feet Road junction.',
      recommendedAction: 'Pre-deploy BWSSB drainage pump trucks and clear the secondary drain vents near Maharaja Junction.'
    },
    {
      sector: 'Whitefield ORR IT Corridor',
      riskLevel: 'medium' as const,
      probability: 60,
      description: 'Silt deposits in roadside canals will reduce drainage throughput by 40%, potentially waterlogging low-lying lanes near tech parks.',
      recommendedAction: 'Deploy emergency vacuum suction vehicles to clear concrete slurry blocks in tech corridor arterial drains.'
    },
    {
      sector: 'HSR Layout Sector 3 & 4',
      riskLevel: 'high' as const,
      probability: 75,
      description: 'Agara lake spillway overflow channel is partially clogged with construction waste, triggering a water backing-up threat.',
      recommendedAction: 'Deploy JCB excavators to immediately dredge the waste pile at Plot 45A to allow free overflow path.'
    },
    {
      sector: 'Indiranagar Metro Stretch',
      riskLevel: 'low' as const,
      probability: 30,
      description: 'Minor puddling expected around pillar bases but storm-water channels are clear.',
      recommendedAction: 'Standard routine patrol by ward sweepers to clear dry leaf accumulation over storm grates.'
    }
  ]
};
