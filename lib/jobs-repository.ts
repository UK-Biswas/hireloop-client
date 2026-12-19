import { randomUUID } from "node:crypto";

import { connection } from "next/server";
import { ObjectId, type UpdateFilter } from "mongodb";

import { getJobsDb } from "./mongodb";
import {
    EMPLOYMENT_TYPES,
    JOB_STATUSES,
    WORK_MODES,
    type JobPatch,
    type JobStatus,
    type NewJobInput,
    type RecruiterJob,
} from "./job-types";

const JOBS_COLLECTION = "jobs";
const JOB_FILTER = { kind: "job" } as const;

type JobId = string | ObjectId;

type JobDocument = Omit<RecruiterJob, "id"> & {
    _id: JobId;
    kind: "job";
    createdAt: Date | string;
};

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

async function getJobsCollection() {
    const db = await getJobsDb();

    // MongoDB creates the collection on the first real job insert.
    return db.collection<JobDocument>(JOBS_COLLECTION);
}

// Seed data uses ObjectId values while jobs created through the app use UUID
// strings, so lookups have to accept both representations.
function toIdFilter(id: string): JobId {
    return OBJECT_ID_PATTERN.test(id) ? new ObjectId(id) : id;
}

function toRecruiterJob(doc: JobDocument): RecruiterJob {
    return {
        id: typeof doc._id === "string" ? doc._id : doc._id.toHexString(),
        title: doc.title,
        company: doc.company,
        location: doc.location,
        type: doc.type,
        workMode: doc.workMode,
        salary: doc.salary,
        description: doc.description ?? "",
        category: doc.category ?? "",
        status: doc.status,
        applicants: doc.applicants ?? 0,
        posted: doc.posted,
    };
}

function cleanString(
    value: unknown,
    field: string,
    options: { required?: boolean; maxLength?: number } = {}
) {
    if (value === undefined || value === null || value === "") {
        if (options.required) {
            throw new Error(`${field} is required.`);
        }
        return "";
    }

    if (typeof value !== "string") {
        throw new Error(`${field} must be text.`);
    }

    const trimmed = value.trim();

    if (options.required && trimmed.length === 0) {
        throw new Error(`${field} is required.`);
    }
    if (trimmed.length > (options.maxLength ?? 500)) {
        throw new Error(`${field} is too long.`);
    }

    return trimmed;
}

function cleanChoice<T extends string>(
    value: unknown,
    choices: readonly T[],
    field: string
): T {
    const normalized = cleanString(value, field);

    if (!choices.includes(normalized as T)) {
        throw new Error(`Choose a valid ${field.toLowerCase()}.`);
    }

    return normalized as T;
}

function normalizeJobInput(input: NewJobInput): NewJobInput {
    if (!input || typeof input !== "object") {
        throw new Error("Invalid job details.");
    }

    return {
        title: cleanString(input.title, "Job title", {
            required: true,
            maxLength: 120,
        }),
        company: cleanString(input.company, "Company", { maxLength: 120 }),
        location: cleanString(input.location, "Location", {
            required: true,
            maxLength: 120,
        }),
        type: cleanChoice(input.type, EMPLOYMENT_TYPES, "Employment type"),
        workMode: cleanChoice(input.workMode, WORK_MODES, "Work mode"),
        salary: cleanString(input.salary, "Salary", { maxLength: 120 }),
        description: cleanString(input.description, "Description", {
            maxLength: 5000,
        }),
        category: cleanString(input.category, "Category", {
            maxLength: 120,
        }),
    };
}

function normalizeJobPatch(patch: JobPatch): JobPatch {
    if (!patch || typeof patch !== "object") {
        throw new Error("Invalid job update.");
    }

    const normalized: JobPatch = {};

    if ("title" in patch) {
        normalized.title = cleanString(patch.title, "Job title", {
            required: true,
            maxLength: 120,
        });
    }
    if ("company" in patch) {
        normalized.company = cleanString(patch.company, "Company", {
            maxLength: 120,
        });
    }
    if ("location" in patch) {
        normalized.location = cleanString(patch.location, "Location", {
            required: true,
            maxLength: 120,
        });
    }
    if ("type" in patch) {
        normalized.type = cleanChoice(
            patch.type,
            EMPLOYMENT_TYPES,
            "Employment type"
        );
    }
    if ("workMode" in patch) {
        normalized.workMode = cleanChoice(
            patch.workMode,
            WORK_MODES,
            "Work mode"
        );
    }
    if ("salary" in patch) {
        normalized.salary = cleanString(patch.salary, "Salary", {
            maxLength: 120,
        });
    }
    if ("description" in patch) {
        normalized.description = cleanString(patch.description, "Description", {
            maxLength: 5000,
        });
    }
    if ("category" in patch) {
        normalized.category = cleanString(patch.category, "Category", {
            maxLength: 120,
        });
    }
    if ("status" in patch) {
        const status = cleanString(patch.status, "Status");

        if (!JOB_STATUSES.includes(status as JobStatus)) {
            throw new Error("Invalid job status.");
        }
        normalized.status = status as JobStatus;
    }

    return normalized;
}

export async function listJobs(): Promise<RecruiterJob[]> {
    // Direct database reads are not cached by Next.js, but connection() keeps
    // the jobs page request-specific instead of prerendering it at build time.
    await connection();

    const collection = await getJobsCollection();
    const docs = await collection
        .find(JOB_FILTER, { sort: { createdAt: -1, _id: -1 } })
        .toArray();

    return docs.map(toRecruiterJob);
}

export async function createJob(input: NewJobInput): Promise<RecruiterJob> {
    const values = normalizeJobInput(input);
    const doc: JobDocument = {
        _id: randomUUID(),
        kind: "job",
        ...values,
        company: values.company || "Nova Labs",
        status: "Active",
        applicants: 0,
        posted: "Just now",
        createdAt: new Date(),
    };

    const collection = await getJobsCollection();
    await collection.insertOne(doc);

    return toRecruiterJob(doc);
}

export async function updateJob(
    id: string,
    patch: JobPatch
): Promise<RecruiterJob> {
    if (typeof id !== "string" || id.trim().length === 0) {
        throw new Error("Missing job id.");
    }

    const collection = await getJobsCollection();
    const values = normalizeJobPatch(patch);
    const set: Partial<JobDocument> = {};

    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined) {
            Object.assign(set, { [key]: value });
        }
    }

    if (Object.keys(set).length > 0) {
        const result = await collection.updateOne(
            { _id: toIdFilter(id), ...JOB_FILTER },
            { $set: set } as UpdateFilter<JobDocument>
        );

        if (result.matchedCount === 0) {
            throw new Error("This job no longer exists.");
        }
    }

    const doc = await collection.findOne({
        _id: toIdFilter(id),
        ...JOB_FILTER,
    });

    if (!doc) {
        throw new Error("This job no longer exists.");
    }

    return toRecruiterJob(doc);
}

export async function deleteJob(id: string): Promise<boolean> {
    if (typeof id !== "string" || id.trim().length === 0) {
        throw new Error("Missing job id.");
    }

    const collection = await getJobsCollection();
    const result = await collection.deleteOne({
        _id: toIdFilter(id),
        ...JOB_FILTER,
    });

    return result.deletedCount > 0;
}

export async function duplicateJob(
    id: string
): Promise<RecruiterJob | null> {
    if (typeof id !== "string" || id.trim().length === 0) {
        throw new Error("Missing job id.");
    }

    const collection = await getJobsCollection();
    const source = await collection.findOne({
        _id: toIdFilter(id),
        ...JOB_FILTER,
    });

    if (!source) {
        return null;
    }

    const copy: JobDocument = {
        ...source,
        _id: randomUUID(),
        title: `${source.title} (Copy)`,
        status: "Draft",
        applicants: 0,
        posted: "Just now",
        createdAt: new Date(),
    };

    await collection.insertOne(copy);

    return toRecruiterJob(copy);
}
