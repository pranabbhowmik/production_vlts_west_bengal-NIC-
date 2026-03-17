// roleConfig.js - Centralized Role & Access Control Configuration

// ============================================
// ROLE DEFINITIONS (normalized to lowercase)
// ============================================

export const ROLE_LEVELS = {
  ADMIN: "admin",
  DMO: "dmo",
  OEM: "oem",
};

// Admin level roles (full access)
export const ADMIN_ROLES = ["admin", "ddps", "dr", "administrator"];

// DMO level roles (restricted access - cannot access user-management, stage-key)
export const DMO_ROLES = [
  "dmo",
  "ld",
  "ud",
  "godown_inspector",
  "fci_inspector",
  "qc_inspector",
  "municipal inspector",
  "ddr",
  "jd",
  "block inspector",
  "ro inspector",
  "inspector",
  "distcont",
  "scfs",
  "ricemiller",
  "shgpo",
  "societypo",
  "adc",
];

// OEM level roles (very restricted - only monitoring, track, messages, vehicles)
export const OEM_ROLES = ["oem", "oem-executive"];

// ============================================
// TAB/PAGE DEFINITIONS
// ============================================

export const ALL_TABS = [
  { tab: "Dashboard", route: "dashboard", icon: "bxs-home" },
  { tab: "Monitoring", route: "monitoring", icon: "bxs-dashboard" },
  { tab: "Track", route: "track", icon: "bxs-location-plus" },
  { tab: "Messages", route: "messages", icon: "bxs-message" },
  { tab: "Geofence", route: "geofence", icon: "bxs-map" },
  { tab: "Vehicles", route: "vehicles", icon: "bxs-id-card" },
  { tab: "Trips", route: "trips", icon: "bxs-file" },
  { tab: "Users", route: "users", icon: "bxs-user" },
  { tab: "hello_world", route: "hello-world", icon: "bxs-smile" },
  { tab: "IMEI Checker", route: "imei-checker", icon: "bxs-mobile" },
  {
    tab: "Users Management",
    route: "user-management",
    icon: "bxs-user-detail",
  },
  { tab: "Stage Key", route: "stage-key", icon: "bxs-layer" },
];

// ============================================
// ACCESS CONTROL MAPPINGS
// ============================================

// Pages accessible by each role level
export const ROLE_ACCESS = {
  [ROLE_LEVELS.ADMIN]: [
    "Dashboard",
    // "Dashboard New",
    "Monitoring",
    "IMEI Checker",
    // "Movement",
    "hello_world",
    "Track",
    "Messages",
    "Geofence",
    "Vehicles",
    "Trips",
    "Users",
    "Users Management",
    "Stage Key",
    "Reset Password",
  ],

  [ROLE_LEVELS.DMO]: [
    "Dashboard",
    "Monitoring",
    "Track",
    "Messages",
    "Geofence",
    "Vehicles",
    "Trips",
    "Users",
  ],

  [ROLE_LEVELS.OEM]: [
    "Monitoring",
    "Track",
    "IMEI Checker",
    "Messages",
    "Vehicles",
    "Reset Password", // OEM can change password
  ],
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Normalize role name to lowercase for comparison
 */
export const normalizeRole = (role) => {
  if (!role || typeof role !== "string") return "";
  return role.toLowerCase().trim();
};

/**
 * Determine the role level for a given role
 */
export const getRoleLevel = (role) => {
  const normalized = normalizeRole(role);

  if (ADMIN_ROLES.includes(normalized)) {
    return ROLE_LEVELS.ADMIN;
  }

  if (DMO_ROLES.includes(normalized)) {
    return ROLE_LEVELS.DMO;
  }

  if (OEM_ROLES.includes(normalized)) {
    return ROLE_LEVELS.OEM;
  }

  return null; // Unknown role
};

/**
 * Get all role levels for a user (handles multiple roles)
 */
export const getUserRoleLevels = (userRoles = []) => {
  const levels = new Set();

  userRoles.forEach((role) => {
    const roleStr = typeof role === "object" ? role.name : role;
    const level = getRoleLevel(roleStr);
    if (level) {
      levels.add(level);
    }
  });

  return Array.from(levels);
};

/**
 * Get accessible pages/tabs for user
 */
export const getAccessibleTabs = (userRoles = []) => {
  const roleLevels = getUserRoleLevels(userRoles);

  if (roleLevels.length === 0) {
    return []; // No valid roles
  }

  const accessiblePages = new Set();

  // Combine access from all role levels (most permissive wins)
  roleLevels.forEach((level) => {
    ROLE_ACCESS[level]?.forEach((page) => {
      accessiblePages.add(page);
    });
  });

  return Array.from(accessiblePages);
};

/**
 * Check if user has access to a specific page/tab
 */
export const hasAccessToPage = (userRoles = [], pageName) => {
  const accessiblePages = getAccessibleTabs(userRoles);
  return accessiblePages.includes(pageName);
};

/**
 * Get default route for user (first accessible page)
 */
export const getDefaultRoute = (userRoles = []) => {
  const roleLevels = getUserRoleLevels(userRoles);

  // Priority order for default routes
  if (roleLevels.includes(ROLE_LEVELS.ADMIN)) {
    return "dashboard";
  }

  if (roleLevels.includes(ROLE_LEVELS.DMO)) {
    return "dashboard";
  }

  if (roleLevels.includes(ROLE_LEVELS.OEM)) {
    return "monitoring";
  }

  return "dashboard"; // Fallback
};

/**
 * Get visible tabs for header navigation
 */
export const getVisibleTabs = (userRoles = []) => {
  const accessiblePages = getAccessibleTabs(userRoles);

  return ALL_TABS.filter((tab) => accessiblePages.includes(tab.tab));
};
