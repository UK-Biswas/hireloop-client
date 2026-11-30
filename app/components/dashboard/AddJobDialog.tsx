"use client";

import * as React from "react";
import { BriefcaseBusiness, Plus, X } from "lucide-react";

import {
    EMPLOYMENT_TYPES as employmentTypes,
    WORK_MODES as workModes,
    type NewJobInput,
} from "@/lib/job-types";
import { cn } from "@/lib/utils";

export type { NewJobInput } from "@/lib/job-types";

const emptyForm: NewJobInput = {
    title: "",
    company: "",
    location: "",
    type: "Full-time",
    workMode: "Remote",
    salary: "",
    description: "",
};

export function AddJobDialog({
    open,
    onOpenChange,
    onAdd,
    initialJob,
    mode = "create",
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAdd: (job: NewJobInput) => void | Promise<void>;
    initialJob?: NewJobInput | null;
    mode?: "create" | "edit";
}) {
    const [form, setForm] = React.useState<NewJobInput>(
        initialJob ?? emptyForm
    );
    const [submitting, setSubmitting] = React.useState(false);
    const [errors, setErrors] = React.useState<
        Partial<Record<keyof NewJobInput, string>>
    >({});
    const firstFieldRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const focusTimer = window.setTimeout(
            () => firstFieldRef.current?.focus(),
            50
        );

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onOpenChange(false);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.clearTimeout(focusTimer);
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, onOpenChange]);

    function close() {
        setForm(initialJob ?? emptyForm);
        setErrors({});
        onOpenChange(false);
    }

    function updateField<K extends keyof NewJobInput>(
        key: K,
        value: NewJobInput[K]
    ) {
        setForm((current) => ({ ...current, [key]: value }));
        setErrors((current) => ({ ...current, [key]: undefined }));
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting) {
            return;
        }

        const nextErrors: Partial<Record<keyof NewJobInput, string>> = {};

        if (!form.title.trim()) {
            nextErrors.title = "Job title is required.";
        }
        if (!form.location.trim()) {
            nextErrors.location = "Location is required.";
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setSubmitting(true);

        try {
            await onAdd({
                ...form,
                title: form.title.trim(),
                company: form.company.trim(),
                location: form.location.trim(),
                salary: form.salary.trim(),
                description: form.description.trim(),
            });
            // The parent closes the dialog only after the database write succeeds.
        } finally {
            setSubmitting(false);
        }
    }

    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
            <button
                type="button"
                aria-label="Close add job dialog"
                className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
                onClick={close}
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-job-title"
                className="relative z-10 flex max-h-[92svh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-white/[0.08] bg-[#141416] shadow-[0_30px_120px_-20px_rgba(0,0,0,0.9)] sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
                    <div className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#5c53fe]/30 bg-[#5c53fe]/15 text-[#a49eff]">
                            <BriefcaseBusiness className="size-[18px]" />
                        </span>
                        <div>
                            <h2
                                id="add-job-title"
                                className="font-manrope text-base font-semibold text-[#f4f4f5]"
                            >
                                {mode === "edit" ? "Edit job" : "Post a new job"}
                            </h2>
                            <p className="mt-0.5 font-inter text-xs text-[#7c7f87]">
                                {mode === "edit"
                                    ? "Update the details candidates see on this posting."
                                    : "Publish a role and start receiving applicants."}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={close}
                        aria-label="Close dialog"
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#7c7f87] transition-colors hover:bg-white/5 hover:text-white"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex-1 space-y-4 overflow-y-auto p-5"
                >
                    <Field label="Job title" htmlFor="job-title" error={errors.title}>
                        <input
                            ref={firstFieldRef}
                            id="job-title"
                            value={form.title}
                            onChange={(event) =>
                                updateField("title", event.target.value)
                            }
                            placeholder="e.g. Senior Product Designer"
                            className={inputClass(Boolean(errors.title))}
                        />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Company"
                            htmlFor="job-company"
                            hint="Optional"
                        >
                            <input
                                id="job-company"
                                value={form.company}
                                onChange={(event) =>
                                    updateField("company", event.target.value)
                                }
                                placeholder="Nova Labs"
                                className={inputClass(false)}
                            />
                        </Field>

                        <Field
                            label="Location"
                            htmlFor="job-location"
                            error={errors.location}
                        >
                            <input
                                id="job-location"
                                value={form.location}
                                onChange={(event) =>
                                    updateField("location", event.target.value)
                                }
                                placeholder="Remote / New York, NY"
                                className={inputClass(Boolean(errors.location))}
                            />
                        </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Employment type" htmlFor="job-type">
                            <select
                                id="job-type"
                                value={form.type}
                                onChange={(event) =>
                                    updateField("type", event.target.value)
                                }
                                className={inputClass(false)}
                            >
                                {employmentTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Work mode" htmlFor="job-mode">
                            <select
                                id="job-mode"
                                value={form.workMode}
                                onChange={(event) =>
                                    updateField("workMode", event.target.value)
                                }
                                className={inputClass(false)}
                            >
                                {workModes.map((mode) => (
                                    <option key={mode} value={mode}>
                                        {mode}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <Field
                        label="Salary range"
                        htmlFor="job-salary"
                        hint="Optional"
                    >
                        <input
                            id="job-salary"
                            value={form.salary}
                            onChange={(event) =>
                                updateField("salary", event.target.value)
                            }
                            placeholder="$110k - $140k"
                            className={inputClass(false)}
                        />
                    </Field>

                    <Field
                        label="Role description"
                        htmlFor="job-description"
                        hint="Optional"
                    >
                        <textarea
                            id="job-description"
                            value={form.description}
                            onChange={(event) =>
                                updateField("description", event.target.value)
                            }
                            rows={3}
                            placeholder="What will this person work on?"
                            className={cn(inputClass(false), "h-auto py-2")}
                        />
                    </Field>

                    <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={close}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.1] px-4 font-inter text-xs font-semibold text-[#d4d4d8] transition-colors hover:bg-white/5 hover:text-white"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#5c53fe] px-4 font-inter text-xs font-semibold text-white shadow-[0_8px_24px_-10px_#5c53fe] transition-colors hover:bg-[#6d65ff] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Plus className="size-3.5" />
                            {submitting
                                ? "Saving..."
                                : mode === "edit"
                                  ? "Save changes"
                                  : "Publish job"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function inputClass(hasError: boolean) {
    return cn(
        "h-9 w-full rounded-lg border bg-[#0e0e11] px-3 font-inter text-xs text-[#f4f4f5] outline-none transition-colors placeholder:text-[#5f626a]",
        "focus:border-[#5c53fe]/70 focus:ring-2 focus:ring-[#5c53fe]/20",
        hasError ? "border-rose-400/60" : "border-white/[0.09]"
    );
}

function Field({
    label,
    htmlFor,
    hint,
    error,
    children,
}: {
    label: string;
    htmlFor: string;
    hint?: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
                <label
                    htmlFor={htmlFor}
                    className="font-inter text-[11px] font-semibold text-[#a1a4aa]"
                >
                    {label}
                </label>
                {hint ? (
                    <span className="font-inter text-[10px] text-[#7c7f87]">
                        {hint}
                    </span>
                ) : null}
            </div>
            {children}
            {error ? (
                <p className="font-inter text-[10px] text-rose-300">{error}</p>
            ) : null}
        </div>
    );
}
