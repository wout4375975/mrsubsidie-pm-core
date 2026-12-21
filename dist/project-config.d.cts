import { R as RegelingCode, a as RegelingConfig } from './registry-4MoB9sWB.cjs';
import './partner-documents.cjs';

/** Environment variables as provided by the deployment (for example process.env). */
type ProjectEnvironment = Readonly<Record<string, string | undefined>>;
type ProjectConfig = {
    airtable: {
        baseId: string;
    };
    project: {
        name: string;
        number: string;
        shortName: string;
        subtitle: string;
        description: string;
        startsOn: string;
        endsOn: string;
        periodLabel: string;
        regeling: RegelingCode;
        subsidyRate: number;
        subsidyAmount: number;
        totalApprovedCosts: number;
        advanceAmount: number;
        baseUrl: string;
        /** Tijdelijke compatibiliteitsaliassen voor bestaande rapport- en dashboardcontracten. */
        subsidyPercentage: number;
        totalBudget: number;
        magicLinkBaseUrl: string;
    };
    regeling: RegelingConfig;
    notifications: {
        projectLeadEmails: readonly string[];
    };
};
/**
 * Validates a deployment's PROJECT_* and AIRTABLE_BASE_ID settings and builds
 * the project configuration. Pure: the caller passes the environment and
 * decides about caching.
 */
declare function createProjectConfig(environment: ProjectEnvironment): ProjectConfig;

export { type ProjectConfig, type ProjectEnvironment, createProjectConfig };
