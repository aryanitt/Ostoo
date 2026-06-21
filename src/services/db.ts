import { Workspace, Board, Task, Activity, User, Column, ActivityActionType } from "../types";

const LOCAL_STORAGE_KEY = "workspaceflow_mock_db";
const DB_VERSION = "india-v9"; // bump this to force re-seed on next load
const DB_VERSION_KEY = "workspaceflow_db_version";

interface DBData {
  users: User[];
  workspaces: Workspace[];
  boards: Board[];
  tasks: Task[];
  activities: Activity[];
}

const DEFAULT_USERS: User[] = [
  { id: "u-1", email: "admin@workspaceflow.com", name: "Aryan gupta", avatarUrl: "AG" },
  { id: "u-2", email: "alice@workspaceflow.com", name: "Anjali Nair", avatarUrl: "AN" },
  { id: "u-3", email: "bob@workspaceflow.com", name: "Aditya Patel", avatarUrl: "AP" },
  { id: "u-4", email: "charlie@workspaceflow.com", name: "Priya Rao", avatarUrl: "PR" }
];

const DEFAULT_WORKSPACES: Workspace[] = [
  {
    id: "w-1",
    name: "Engineering Core",
    description: "Primary product, platform infrastructure, and feature development team workspace.",
    memberCount: 8
  },
  {
    id: "w-2",
    name: "Marketing & Growth",
    description: "Launch campaigns, branding assets, acquisition pipelines, and community engagement.",
    memberCount: 4
  },
  {
    id: "w-3",
    name: "Osto Supply Chain & Operations",
    description: "Operational control dashboard, supply chain tracking, order processing queues, and fulfillment center logistics.",
    memberCount: 6
  }
];

const DEFAULT_BOARDS: Board[] = [
  {
    id: "b-1",
    workspaceId: "w-1",
    name: "UPI Payment Gateway Integration",
    description: "Design and deployment of direct UPI checkout gates and intents redirection.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-2",
    workspaceId: "w-1",
    name: "Aadhaar e-KYC Verification",
    description: "Implementing OCR scan validation and OTP dispatch grids.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-3",
    workspaceId: "w-1",
    name: "AWS ap-south-1 Failover Setup",
    description: "Configure multi-region database replications for Mumbai failover.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-4",
    workspaceId: "w-2",
    name: "Diwali Festive Launch Campaign",
    description: "Branding assets design, discount promotions, and push alerts calendar.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-5",
    workspaceId: "w-2",
    name: "Instagram Influencer Outreach",
    description: "Collab campaign tracking with Indian tech and lifestyle content creators.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-6",
    workspaceId: "w-2",
    name: "Customer Referral Program",
    description: "Double-sided referral rewards setup and promo code generation ledger.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-7",
    workspaceId: "w-3",
    name: "Order Processing & Dispatch",
    description: "Tracking merchant order confirmations, printing shipping labels, and managing carrier dispatch queues.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-8",
    workspaceId: "w-3",
    name: "Inventory & Fulfillment Restocks",
    description: "Monitoring low-stock alerts, automating vendor purchases, and planning inbound shipments.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-9",
    workspaceId: "w-3",
    name: "Last-Mile Delivery Routing",
    description: "Optimizing driver delivery routes, checking geolocation updates, and monitoring delivery SLA targets.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-10",
    workspaceId: "w-1",
    name: "CI/CD Pipeline Optimization",
    description: "Automating test runners, staging deploys, and Docker image build pipelines.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-11",
    workspaceId: "w-1",
    name: "WMS v2 GraphQL Integration",
    description: "Design low-latency GraphQL queries and resolvers for inventory tracking.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-12",
    workspaceId: "w-1",
    name: "Real-time Fraud & Risk Engine",
    description: "Configuring payment risk checks, scoring logic, and high-frequency cache.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-13",
    workspaceId: "w-2",
    name: "SEO Content Strategy Q3",
    description: "Optimizing organic search traffic, generating backlink networks, and tracking keyword metrics.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-14",
    workspaceId: "w-2",
    name: "B2B Co-Marketing Partnerships",
    description: "Vetting integration partners, mapping commission flows, and launching co-branded ads.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-15",
    workspaceId: "w-2",
    name: "WhatsApp Conversational Assistant",
    description: "Design automated customer support replies, order confirmation alerts, and opt-in nodes.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-16",
    workspaceId: "w-3",
    name: "Cold Chain IoT Telemetry",
    description: "Configure temperature and humidity sensors on transit logistics vehicles.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-17",
    workspaceId: "w-3",
    name: "Fulfillment Center 4 Operations",
    description: "Setup packing zone layouts, sorting grid markers, and local worker shift schedules.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  },
  {
    id: "b-18",
    workspaceId: "w-3",
    name: "Returns & Reverse Logistics",
    description: "Managing RTO scans, instant customer refunds verification, and return routing rules.",
    columns: [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]
  }
];

const DEFAULT_TASKS: Task[] = [
  // Board 1: UPI Payment Gateway Integration
  {
    id: "t-1",
    boardId: "b-1",
    title: "Integrate UPI Deep-linking Intents",
    description: "Configure direct application links to launch GPay, PhonePe, and Paytm checks. Map merchant status hooks for transaction failures.",
    status: "todo",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "t-2",
    boardId: "b-1",
    title: "Localize UI in Hindi, Kannada & Tamil",
    description: "Provide comprehensive translation maps for payment prompts, checkouts notifications, and login credentials blocks.",
    status: "in-progress",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "t-12",
    boardId: "b-1",
    title: "Integrate PhonePe Merchant SDK Verification",
    description: "Verify checkout intent results and webhook integrity locally. Test cross-app fallback mechanisms.",
    status: "review",
    priority: "High",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-13",
    boardId: "b-1",
    title: "Design QR Code PDF Generator API",
    description: "Completed node-canvas renderer to generate dynamic static UPI merchant codes with custom branding overlays.",
    status: "done",
    priority: "Medium",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },

  // Board 2: Aadhaar e-KYC Verification
  {
    id: "t-3",
    boardId: "b-2",
    title: "Optimize OCR scanner accuracy thresholds",
    description: "Integrate custom Tesseract adjustments to process blurred Aadhaar scans and automatically retrieve details fields.",
    status: "todo",
    priority: "Medium",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 15).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-4",
    boardId: "b-2",
    title: "Handle PAN Card Verification API Checks",
    description: "Integrate NSDL/UTIITS PAN validation services to cross-verify client identities before loan approval processing.",
    status: "in-progress",
    priority: "High",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-14",
    boardId: "b-2",
    title: "Setup Aadhaar XML extraction parsers",
    description: "Review client-side decryption of Aadhaar secure offline XML ZIP packets and verify offline signatures.",
    status: "review",
    priority: "Medium",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 8).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-15",
    boardId: "b-2",
    title: "Implement OTP Dispatch Rate Limits",
    description: "Implemented Redis rate limiting on Aadhaar OTP triggers to check spam inputs.",
    status: "done",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },

  // Board 3: AWS ap-south-1 Failover Setup
  {
    id: "t-5",
    boardId: "b-3",
    title: "Setup AWS Mumbai region (ap-south-1) failovers",
    description: "Configure multi-region database replications and map load balancer metrics to minimize lookup lag under 15ms for Indian users.",
    status: "in-progress",
    priority: "Low",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "t-16",
    boardId: "b-3",
    title: "Draft RDS Multi-AZ Replication Strategy",
    description: "Design cluster sync protocols for latency mapping. Check read-replica sync checkpoints.",
    status: "todo",
    priority: "Medium",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 12).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-17",
    boardId: "b-3",
    title: "Test Chaos Mesh Network Latencies",
    description: "Inject network packet failures between ap-south-1 and secondary hubs to ensure high availability metrics.",
    status: "review",
    priority: "Low",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-18",
    boardId: "b-3",
    title: "Configure CloudWatch Metrics Alarms",
    description: "Mapped threshold metrics on CPU utilization and DB connection pool counts.",
    status: "done",
    priority: "High",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },

  // Board 4: Diwali Festive Launch Campaign
  {
    id: "t-6",
    boardId: "b-4",
    title: "Design Diwali Offer Banners for App Carousel",
    description: "Create visual graphics highlighting 10% cashback for purchases made using RuPay credit cards.",
    status: "in-progress",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-7",
    boardId: "b-4",
    title: "Draft Push Notification copy for Festive Season",
    description: "Write catchy push alerts targeting consumers during Diwali shopping windows.",
    status: "review",
    priority: "Medium",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-19",
    boardId: "b-4",
    title: "Configure Festive Landing Page Redirects",
    description: "Prepare temporary assets redirects and traffic handling logic for high festive load flows.",
    status: "todo",
    priority: "Low",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 14).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-20",
    boardId: "b-4",
    title: "Finalize RuPay Cash Back Deal Parameters",
    description: "Obtained legal clearance on double cashback caps for festive purchases.",
    status: "done",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },

  // Board 5: Instagram Influencer Outreach
  {
    id: "t-8",
    boardId: "b-5",
    title: "Identify & Vet 20 Tech Influencers on YouTube",
    description: "Compile lists of popular tech reviewers and personal finance creators under 500k subscribers.",
    status: "todo",
    priority: "Medium",
    assignee: "Meera Iyer",
    dueDate: new Date(Date.now() + 86400000 * 8).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-9",
    boardId: "b-5",
    title: "Draft Sponsorship Agreement & Commission Rates",
    description: "Establish standard commission payouts for referral links shared by target creators.",
    status: "in-progress",
    priority: "Low",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() + 86400000 * 9).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-21",
    boardId: "b-5",
    title: "Compare Creator Pricing Portfolios",
    description: "Track price sheets and historical engagement indexes across targeted platforms.",
    status: "review",
    priority: "Medium",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-22",
    boardId: "b-5",
    title: "Acquire Brand Brief Template Clearance",
    description: "Brief deck vetted by legal for compliance with ASCI rules for influencer marketing disclosures.",
    status: "done",
    priority: "Low",
    assignee: "Meera Iyer",
    dueDate: new Date(Date.now() - 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },

  // Board 6: Customer Referral Program
  {
    id: "t-10",
    boardId: "b-6",
    title: "Design Referral Code Sharing Dialog UI",
    description: "Create interactive user widgets with quick copying handles and WhatsApp forwarding integrations.",
    status: "in-progress",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 10).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-11",
    boardId: "b-6",
    title: "Configure Referral Bonus Auto-Credit Logic",
    description: "Integrate database cron job validations to distribute cashback triggers automatically when referrer signs up.",
    status: "review",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 11).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-23",
    boardId: "b-6",
    title: "Implement Fraudulent Referral Prevention IP filters",
    description: "Set up device fingerprinting and IP location checks on sign-up validation.",
    status: "todo",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 16).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-24",
    boardId: "b-6",
    title: "Write referral landing copy",
    description: "Complete localized copywriting for standard landing invite cards and promo assets.",
    status: "done",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  // Board 7: Order Processing & Dispatch (Osto workspace)
  {
    id: "t-25",
    boardId: "b-7",
    title: "Configure barcode scanning intents",
    description: "Connect handheld laser terminal scanners to register inbound parcel codes automatically.",
    status: "todo",
    priority: "High",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-26",
    boardId: "b-7",
    title: "Optimize picker path routing algorithm",
    description: "Design an A* shortest-path routing mechanism to guide warehouse pickers across shelf aisles efficiently.",
    status: "in-progress",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-27",
    boardId: "b-7",
    title: "Verify shipping label PDF generation template",
    description: "Align barcode dimensions and thermal printer resolution bounds under ZPL layout guidelines.",
    status: "review",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-28",
    boardId: "b-7",
    title: "Deploy bulk order CSV parsing interface",
    description: "Completed frontend dropzone grid for bulk merchant uploads.",
    status: "done",
    priority: "Medium",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() - 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },

  // Board 8: Inventory & Fulfillment Restocks (Osto workspace)
  {
    id: "t-29",
    boardId: "b-8",
    title: "Configure webhook alerts for low stock",
    description: "Trigger SMS notifications when SKU quantity drops below critical safety threshold levels.",
    status: "todo",
    priority: "High",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-30",
    boardId: "b-8",
    title: "Integrate ERP Inbound Manifest Sync",
    description: "Map bulk replenishment XML logs from global cargo vendors into localized DB instances.",
    status: "in-progress",
    priority: "Medium",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 8).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },

  // Board 9: Last-Mile Delivery Routing (Osto workspace)
  {
    id: "t-31",
    boardId: "b-9",
    title: "Optimize driver dispatch geofencing limits",
    description: "Set up automatically triggered boundaries to notify customers when dispatch rider is within 2km.",
    status: "in-progress",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-32",
    boardId: "b-9",
    title: "Draft delivery driver incentive scheme parameters",
    description: "Map payout metrics to check driver attendance records and peak hours delivery margins.",
    status: "review",
    priority: "Low",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-33",
    boardId: "b-9",
    title: "Sync active delivery driver geolocation feed",
    description: "Configured local mock coordinate tracking updates to test visual driver placement updates on map container.",
    status: "done",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-34",
    boardId: "b-10",
    title: "Automate Github Actions test suite run",
    description: "Create workflow configuration to run integration and unit tests on every pull request push.",
    status: "done",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "t-35",
    boardId: "b-10",
    title: "Configure Docker cache layers",
    description: "Optimize building times by using cached stages for node_modules and builds dependencies.",
    status: "done",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-36",
    boardId: "b-10",
    title: "Setup Slack alerts for deployment failures",
    description: "Deliver real-time build and release failure logs into core team communication channels.",
    status: "todo",
    priority: "Low",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-37",
    boardId: "b-11",
    title: "Design schema definitions for warehouse stock queries",
    description: "Map available bins and picking zones into core Graph schema structure.",
    status: "done",
    priority: "High",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "t-38",
    boardId: "b-11",
    title: "Optimize stock resolvers using DataLoader",
    description: "Prevent performance bottlenecks by batching stock balances and item specifications lookups.",
    status: "in-progress",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-39",
    boardId: "b-11",
    title: "Verify subscription triggers for live shelf updates",
    description: "Monitor inventory balance signals and push updates to picking terminal tablets in real-time.",
    status: "todo",
    priority: "Medium",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-40",
    boardId: "b-12",
    title: "Define fraud score rules based on velocity limits",
    description: "Identify automated transactions using high frequency credit card swipe tracking within minutes.",
    status: "todo",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-41",
    boardId: "b-12",
    title: "Integrate Redis key expiration for checkout tracking",
    description: "Flush pending fraud scores regularly to keep memory consumption optimal.",
    status: "todo",
    priority: "Medium",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 8).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-42",
    boardId: "b-13",
    title: "Publish 5 cornerstone blog posts for operational tools",
    description: "Outline supply chain guides, order routing benefits, and merchant fulfillment practices.",
    status: "done",
    priority: "Medium",
    assignee: "Meera Iyer",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "t-43",
    boardId: "b-13",
    title: "Track ranking positions for main keyword lists",
    description: "Configure Google Search Console monitoring for regional logistics keywords search lists.",
    status: "done",
    priority: "Low",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-44",
    boardId: "b-13",
    title: "Fix broken redirect hooks in help docs subdomain",
    description: "Resolve old article paths showing 404 to retain search engine rank points.",
    status: "done",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "t-45",
    boardId: "b-14",
    title: "Pitch joint integration campaigns to top 5 fintech companies",
    description: "Initiate outreach calls and showcase active customer base volumes.",
    status: "in-progress",
    priority: "High",
    assignee: "Meera Iyer",
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-46",
    boardId: "b-14",
    title: "Draft co-branded graphic templates with design team",
    description: "Format brand spacing guidelines, color layouts, and collaborative banner cards.",
    status: "todo",
    priority: "Medium",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() + 86400000 * 10).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-47",
    boardId: "b-15",
    title: "Map out dialog tree node pathways for automated support alerts",
    description: "Format flowcharts mapping order dispatch updates, delays, and cancellation steps.",
    status: "done",
    priority: "High",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: "t-48",
    boardId: "b-15",
    title: "Verify Meta Cloud API webhook signature credentials",
    description: "Deploy secure express server verification endpoint mapping to verification signals.",
    status: "done",
    priority: "Medium",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-49",
    boardId: "b-15",
    title: "Integrate opt-in checkbox prompt inside checkout page flow",
    description: "Encourage consumers to receive real-time order tracking alerts directly via WhatsApp.",
    status: "in-progress",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-50",
    boardId: "b-15",
    title: "Test conversational fallback flows",
    description: "Design logic to route messages to humans when auto response rules score low confidence.",
    status: "todo",
    priority: "Low",
    assignee: "Meera Iyer",
    dueDate: new Date(Date.now() + 86400000 * 9).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-51",
    boardId: "b-16",
    title: "Test temperature sensor calibration ranges on test vehicle 1",
    description: "Configure target ranges between 2 to 8 degrees Celsius for fresh perishables transportation.",
    status: "done",
    priority: "High",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "t-52",
    boardId: "b-16",
    title: "Set up webhook endpoint to receive raw IoT JSON telemetry",
    description: "Deploy server route parsing incoming device coordinates, speed, and ambient metrics.",
    status: "done",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-53",
    boardId: "b-16",
    title: "Optimize MQTT packet payload compression thresholds",
    description: "Decrease payload size using protocol buffers instead of raw string arrays.",
    status: "in-progress",
    priority: "Medium",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-54",
    boardId: "b-16",
    title: "Configure GPS coordinate sync intervals to preserve device battery",
    description: "Reduce ping frequency to once every 60 seconds when vehicle speeds score zero.",
    status: "review",
    priority: "Low",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-55",
    boardId: "b-17",
    title: "Finalize floor map layout for picking bins",
    description: "Format coordinates paths mapping shelves placement to make inventory runs faster.",
    status: "done",
    priority: "High",
    assignee: "Vikram Singh",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "t-56",
    boardId: "b-17",
    title: "Label shelf locations with updated alphanumeric rack codes",
    description: "Print and paste thermal barcodes markers across warehouse zones.",
    status: "done",
    priority: "Medium",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() - 86400000 * 1).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "t-57",
    boardId: "b-17",
    title: "Host training workshop for packing associates",
    description: "Walkthrough sorting logic, boxes selection rules, and bubble wrapping criteria.",
    status: "done",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "t-58",
    boardId: "b-17",
    title: "Deploy local barcodes scanner inventory units to station 1-4",
    description: "Install Android OS app packages and verify serial communication drivers.",
    status: "review",
    priority: "High",
    assignee: "Aditya Patel",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-59",
    boardId: "b-18",
    title: "Integrate automated RTO shipping label scanner API",
    description: "Verify tracking codes scan from courier status response webhooks automatically.",
    status: "done",
    priority: "High",
    assignee: "Aryan gupta",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString().split("T")[0],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "t-60",
    boardId: "b-18",
    title: "Define QC verification checklist criteria for returned goods",
    description: "Assess item packaging damage, verify invoice details match, and file report logs.",
    status: "in-progress",
    priority: "Medium",
    assignee: "Priya Rao",
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "t-61",
    boardId: "b-18",
    title: "Setup automated IMPS instant refund transfers triggers",
    description: "Deliver payment payout instructions once return center records clean inspection status.",
    status: "todo",
    priority: "High",
    assignee: "Anjali Nair",
    dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split("T")[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const DEFAULT_ACTIVITIES: Activity[] = [
  {
    id: "act-1",
    workspaceId: "w-1",
    boardId: "b-1",
    userName: "Aryan gupta",
    actionType: "CREATE",
    taskTitle: "Integrate UPI Deep-linking Intents",
    details: "Created task in Todo",
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() // 5 min ago
  },
  {
    id: "act-2",
    workspaceId: "w-1",
    boardId: "b-1",
    userName: "Priya Rao",
    actionType: "UPDATE",
    taskTitle: "Localize UI in Hindi, Kannada & Tamil",
    details: "Changed priority from Medium to High",
    timestamp: new Date(Date.now() - 1000 * 60 * 32).toISOString() // 32 min ago
  },
  {
    id: "act-3",
    workspaceId: "w-1",
    boardId: "b-1",
    userName: "Aditya Patel",
    actionType: "CREATE",
    taskTitle: "Setup AWS Mumbai region (ap-south-1) failovers",
    details: "Created task in Todo",
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString() // 2 hrs ago
  }
];

class MockDB {
  private getStore(): DBData {
    if (typeof window === "undefined") {
      return {
        users: DEFAULT_USERS,
        workspaces: DEFAULT_WORKSPACES,
        boards: DEFAULT_BOARDS,
        tasks: DEFAULT_TASKS,
        activities: DEFAULT_ACTIVITIES
      };
    }
    const storedVersion = localStorage.getItem(DB_VERSION_KEY);
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw || storedVersion !== DB_VERSION) {
      const data: DBData = {
        users: DEFAULT_USERS,
        workspaces: DEFAULT_WORKSPACES,
        boards: DEFAULT_BOARDS,
        tasks: DEFAULT_TASKS,
        activities: DEFAULT_ACTIVITIES
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(DB_VERSION_KEY, DB_VERSION);
      return data;
    }
    return JSON.parse(raw);
  }

  private saveStore(data: DBData) {
    if (typeof window !== "undefined") {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    }
  }

  // Workspaces
  getWorkspaces(): Workspace[] {
    return this.getStore().workspaces;
  }

  getWorkspace(id: string): Workspace | undefined {
    return this.getStore().workspaces.find((w) => w.id === id);
  }

  createWorkspace(name: string, description: string): Workspace {
    const store = this.getStore();
    const newWs: Workspace = {
      id: `w-${Date.now()}`,
      name,
      description,
      memberCount: 1
    };
    store.workspaces.push(newWs);
    this.saveStore(store);

    // Create a default board for this workspace automatically
    this.createBoard(newWs.id, "Sprint Planning", "Active sprint boards for tasks.", [
      { id: "todo", name: "Todo" },
      { id: "in-progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "done", name: "Done" }
    ]);

    return newWs;
  }

  // Boards
  getBoards(workspaceId: string): Board[] {
    return this.getStore().boards.filter((b) => b.workspaceId === workspaceId);
  }

  getBoard(id: string): Board | undefined {
    return this.getStore().boards.find((b) => b.id === id);
  }

  createBoard(workspaceId: string, name: string, description: string, columns?: Column[]): Board {
    const store = this.getStore();
    const newBoard: Board = {
      id: `b-${Date.now()}`,
      workspaceId,
      name,
      description,
      columns: columns || [
        { id: "todo", name: "Todo" },
        { id: "in-progress", name: "In Progress" },
        { id: "review", name: "Review" },
        { id: "done", name: "Done" }
      ]
    };
    store.boards.push(newBoard);
    this.saveStore(store);
    return newBoard;
  }

  updateBoardColumns(boardId: string, columns: Column[]): Board | undefined {
    const store = this.getStore();
    const index = store.boards.findIndex((b) => b.id === boardId);
    if (index === -1) return undefined;
    store.boards[index].columns = columns;
    this.saveStore(store);
    return store.boards[index];
  }

  deleteBoard(boardId: string): boolean {
    const store = this.getStore();
    const boardIndex = store.boards.findIndex((b) => b.id === boardId);
    if (boardIndex === -1) return false;
    const board = store.boards[boardIndex];
    // Remove board
    store.boards.splice(boardIndex, 1);
    // Remove all tasks belonging to this board
    store.tasks = store.tasks.filter((t) => t.boardId !== boardId);
    this.saveStore(store);
    return true;
  }

  // Tasks
  getTasks(boardId: string): Task[] {
    return this.getStore().tasks.filter((t) => t.boardId === boardId);
  }

  getTask(id: string): Task | undefined {
    return this.getStore().tasks.find((t) => t.id === id);
  }

  createTask(boardId: string, taskData: Partial<Task>, userName: string): Task {
    const store = this.getStore();
    const newTask: Task = {
      id: `t-${Date.now()}`,
      boardId,
      title: taskData.title || "Untitled Task",
      description: taskData.description || "",
      status: taskData.status || "todo",
      priority: taskData.priority || "Medium",
      assignee: taskData.assignee || "Unassigned",
      dueDate: taskData.dueDate || new Date().toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    store.tasks.push(newTask);
    this.saveStore(store);

    // Activity Log
    const board = store.boards.find((b) => b.id === boardId);
    const colName = board?.columns.find((c) => c.id === newTask.status)?.name || newTask.status;
    this.logActivity(
      board?.workspaceId || "w-1",
      boardId,
      userName,
      "CREATE",
      newTask.title,
      `Created task in column "${colName}"`
    );

    return newTask;
  }

  updateTask(id: string, taskData: Partial<Task>, userName: string): Task | undefined {
    const store = this.getStore();
    const index = store.tasks.findIndex((t) => t.id === id);
    if (index === -1) return undefined;

    const oldTask = store.tasks[index];
    const updatedTask: Task = {
      ...oldTask,
      ...taskData,
      id: oldTask.id, // ensure ID doesn't change
      boardId: oldTask.boardId, // ensure board doesn't change
      updatedAt: new Date().toISOString()
    };

    store.tasks[index] = updatedTask;
    this.saveStore(store);

    // Figure out activity details
    const board = store.boards.find((b) => b.id === oldTask.boardId);
    let details = "Updated details";

    if (taskData.status && taskData.status !== oldTask.status) {
      const fromName = board?.columns.find((c) => c.id === oldTask.status)?.name || oldTask.status;
      const toName = board?.columns.find((c) => c.id === taskData.status)?.name || taskData.status;
      details = `${fromName} → ${toName}`;
      this.logActivity(
        board?.workspaceId || "w-1",
        oldTask.boardId,
        userName,
        "MOVE",
        updatedTask.title,
        details
      );
    } else {
      const changes: string[] = [];
      if (taskData.title && taskData.title !== oldTask.title) changes.push("Title changed");
      if (taskData.priority && taskData.priority !== oldTask.priority) changes.push(`Priority: ${oldTask.priority} → ${taskData.priority}`);
      if (taskData.assignee && taskData.assignee !== oldTask.assignee) changes.push(`Assignee: ${taskData.assignee}`);
      if (taskData.dueDate && taskData.dueDate !== oldTask.dueDate) changes.push(`Due date updated`);
      
      details = changes.length > 0 ? changes.join(", ") : "Updated details";
      this.logActivity(
        board?.workspaceId || "w-1",
        oldTask.boardId,
        userName,
        "UPDATE",
        updatedTask.title,
        details
      );
    }

    return updatedTask;
  }

  deleteTask(id: string, userName: string): boolean {
    const store = this.getStore();
    const index = store.tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;

    const task = store.tasks[index];
    const board = store.boards.find((b) => b.id === task.boardId);
    store.tasks.splice(index, 1);
    this.saveStore(store);

    this.logActivity(
      board?.workspaceId || "w-1",
      task.boardId,
      userName,
      "DELETE",
      task.title,
      "Deleted task"
    );

    return true;
  }

  // Activities
  getActivities(workspaceId: string): Activity[] {
    // Sort descending by timestamp
    return this.getStore()
      .activities.filter((a) => a.workspaceId === workspaceId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  logActivity(
    workspaceId: string,
    boardId: string | undefined,
    userName: string,
    actionType: ActivityActionType,
    taskTitle: string,
    details: string
  ): Activity {
    const store = this.getStore();
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      workspaceId,
      boardId,
      userName,
      actionType,
      taskTitle,
      details,
      timestamp: new Date().toISOString()
    };
    store.activities.unshift(newActivity);
    // Keep it trimmed to top 50 logs to prevent layout bloat
    if (store.activities.length > 50) {
      store.activities = store.activities.slice(0, 50);
    }
    this.saveStore(store);
    return newActivity;
  }
}

export const db = new MockDB();
export const mockUsers = DEFAULT_USERS;
export const mockDefaultUser = DEFAULT_USERS[0];
export const mockWorkspaceDefault = DEFAULT_WORKSPACES[0];
