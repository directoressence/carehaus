export type CareHausLocation = {
  id: string;
  name: string;
  address?: string;
  timezone: string;
  contact?: string;
  inPersonServiceSlugs: string[];
  telehealthJurisdictions: string[];
  hoursStatus: "pending-owner-approval" | "approved";
  availabilitySource: "browser-demo" | "cerbo-future";
  status: "provisional" | "active" | "inactive";
  launchDate?: string;
  policyRefs: string[];
  directions?: string;
};

export const LOCATIONS: CareHausLocation[] = [{
  id: "los-angeles-provisional",
  name: "Los Angeles",
  timezone: "America/Los_Angeles",
  inPersonServiceSlugs: [],
  telehealthJurisdictions: [],
  hoursStatus: "pending-owner-approval",
  availabilitySource: "browser-demo",
  status: "provisional",
  policyRefs: [],
}];
