import { useEffect, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { cn } from "../../../../lib/utils";
import {
  CloseButton,
  GhostButton,
  ModalShell,
  PrimaryButton,
  fieldClass,
} from "../../Library/components/LibraryBits";
import { useCreateEvent, useUpdateEvent } from "../hooks/eventHooks";
import {
  EVENT_CATEGORIES,
  EVENT_MODES,
  type EventFormValues,
  type EventItem,
} from "../types/eventTypes";
import { CATEGORY_META,
  MODE_META, toIso, toLocalInput } from "../utils/eventUtils";

import { EventSelect } from "./EventSelect";

const MAX_IMAGE = 5 * 1024 * 1024;
const dtField = cn(fieldClass, "dark:[color-scheme:dark]");

type Errors = Partial<Record<keyof EventFormValues | "image", string>>;

const emptyValues = (): EventFormValues => ({
  title: "",
  description: "",
  category: "Campus Life",
  mode: "physical",
  startTime: "",
  endTime: "",
  location: "",
  onlineLink: "",
  capacity: "",
});

const valuesFrom = (e: EventItem): EventFormValues => ({
  title: e.title,
  description: e.description,
  category: e.category,
  mode: e.mode,
  startTime: toLocalInput(e.startTime),
  endTime: toLocalInput(e.endTime),
  location: e.location ?? "",
  onlineLink: e.onlineLink ?? "",
  capacity: e.capacity ? String(e.capacity) : "",
});

const validate = (v: EventFormValues, isEdit: boolean): Errors => {
  const err: Errors = {};
  if (v.title.trim().length < 3) err.title = "Give your event a title of at least 3 characters.";
  if (v.title.trim().length > 120) err.title = "Keep the title under 120 characters.";
  if (v.description.trim().length < 10)
    err.description = "Tell people what to expect, at least 10 characters.";
  if (!v.startTime) err.startTime = "Choose when the event starts.";
  else if (!isEdit && new Date(v.startTime) <= new Date())
    err.startTime = "The start time must be in the future.";
  if (v.endTime && v.startTime && new Date(v.endTime) <= new Date(v.startTime))
    err.endTime = "The end time must be after the start time.";
  if ((v.mode === "physical" || v.mode === "hybrid") && !v.location.trim())
    err.location = "Add where the event is happening.";
  if (v.mode === "online" || v.mode === "hybrid") {
    if (!v.onlineLink.trim()) err.onlineLink = "Add the meeting link.";
    else if (!/^https?:\/\/\S+\.\S+/.test(v.onlineLink.trim()))
      err.onlineLink = "Enter a full link starting with http:// or https://.";
  }
  if (v.capacity && (!Number.isInteger(Number(v.capacity)) || Number(v.capacity) < 1))
    err.capacity = "Enter a whole number of 1 or more, or leave it empty.";
  return err;
};

const Field = ({
  label,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) => (
  <label className={cn("flex flex-col gap-1.5", className)}>
    <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{label}</span>
    {children}
    {error ? (
      <span className="text-xs text-red-600 dark:text-red-400" role="alert">
        {error}
      </span>
    ) : hint ? (
      <span className="text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>
    ) : null}
  </label>
);

const FormBody = ({
  initialMode,
  event,
  onClose,
  onSaved,
}: {
  initialMode?: EventFormValues["mode"];
  event?: EventItem;
  onClose: () => void;
  onSaved: (event: EventItem) => void;
}) => {
  const isEdit = !!event;
  const [v, setV] = useState<EventFormValues>(() => (event ? valuesFrom(event) : { ...emptyValues(), mode: initialMode ?? "physical" }));
  const [errors, setErrors] = useState<Errors>({});
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const create = useCreateEvent();
  const update = useUpdateEvent(event?.id ?? "");
  const pending = create.isPending || update.isPending;

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = <K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) => {
    setV((s) => ({ ...s, [key]: value }));
    if (errors[key]) setErrors((s) => ({ ...s, [key]: undefined }));
  };

  const pickFile = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/"))
      return setErrors((s) => ({ ...s, image: "Choose an image file (JPG, PNG or WebP)." }));
    if (f.size > MAX_IMAGE)
      return setErrors((s) => ({ ...s, image: "That image is over 5 MB. Choose a smaller one." }));
    setErrors((s) => ({ ...s, image: undefined }));
    setRemoveImage(false);
    setFile(f);
  };

  const submit = () => {
    const found = validate(v, isEdit);
    setErrors(found);
    if (Object.keys(found).length) return;

    const fd = new FormData();
    fd.append("title", v.title.trim());
    fd.append("description", v.description.trim());
    fd.append("category", v.category);
    fd.append("mode", v.mode);
    fd.append("startTime", toIso(v.startTime));

    const wantsPlace = v.mode !== "online";
    const wantsLink = v.mode !== "physical";
    if (isEdit) {
      // an empty string tells the API to clear the field
      fd.append("endTime", v.endTime ? toIso(v.endTime) : "");
      fd.append("location", wantsPlace ? v.location.trim() : "");
      fd.append("onlineLink", wantsLink ? v.onlineLink.trim() : "");
      fd.append("capacity", v.capacity);
      if (removeImage && !file) fd.append("removeImage", "true");
    } else {
      if (v.endTime) fd.append("endTime", toIso(v.endTime));
      if (wantsPlace && v.location.trim()) fd.append("location", v.location.trim());
      if (wantsLink && v.onlineLink.trim()) fd.append("onlineLink", v.onlineLink.trim());
      if (v.capacity) fd.append("capacity", v.capacity);
    }
    if (file) fd.append("image", file);

    const run = isEdit ? update : create;
    run.mutate(fd, { onSuccess: (data) => onSaved(data.event) });
  };

  const shownImage = preview ?? (!removeImage ? event?.image : undefined);

  return (
    <>
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
            {isEdit ? "Edit event" : "Create an event"}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {isEdit
              ? "People who are going will be notified if you change the time."
              : "Your event is visible to everyone on Leafline once you publish it."}
          </p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* Cover */}
        <div>
          <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            Cover photo
          </span>
          <div
            className={cn(
              "mt-1.5 relative rounded-xl overflow-hidden aspect-[16/7] border border-dashed",
              "border-neutral-300 dark:border-neutral-700 bg-violet-50/50 dark:bg-white/5",
            )}
          >
            {shownImage ? (
              <>
                <img src={shownImage} alt="Cover preview" className="w-full h-full object-cover" />
                <div className="absolute bottom-2.5 right-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="h-8 px-3 rounded-md bg-white/90 !text-black text-xs font-medium  inline-flex items-center gap-1.5 cursor-pointer hover:bg-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setRemoveImage(true);
                    }}
                    className="h-8 px-3 rounded-md bg-white/90 text-xs font-medium !text-red-600 inline-flex items-center gap-1.5 cursor-pointer hover:bg-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer text-neutral-500 dark:text-neutral-400 hover:text-[#4b0082] dark:hover:text-[#d9b8ff] transition-colors"
              >
                <ImagePlus className="w-6 h-6" />
                <span className="text-sm font-medium">Add a cover photo</span>
                <span className="text-xs">Optional. Without one, we use a colored cover.</span>
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {errors.image && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1.5" role="alert">
              {errors.image}
            </p>
          )}
        </div>

        <Field label="Title" error={errors.title}>
          <input
            className={fieldClass}
            value={v.title}
            maxLength={120}
            placeholder="e.g. 200L Chemistry revision night"
            onChange={(e) => set("title", e.target.value)}
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              Category
            </span>
            <EventSelect
              label="Listed under"
              value={v.category}
              onChange={(c) => set("category", c as EventFormValues["category"])}
              options={EVENT_CATEGORIES.map((c) => ({
                value: c,
                label: c,
                icon: CATEGORY_META[c].icon,
                tile: CATEGORY_META[c].gradient,
              }))}
              className="w-full"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              Format
            </span>
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#1a1a1a]"
              role="group"
              aria-label="Format"
            >
              {EVENT_MODES.map((m) => {
                const Icon = MODE_META[m].icon;
                const on = v.mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set("mode", m)}
                    className={cn(
                      "h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
                      on
                        ? "bg-white dark:bg-[#2a2a2a] text-[#4b0082] dark:text-[#d9b8ff] shadow-sm"
                        : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m === "physical" ? "In person" : m === "online" ? "Online" : "Hybrid"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Starts" error={errors.startTime}>
            <input
              type="datetime-local"
              className={dtField}
              value={v.startTime}
              min={isEdit ? undefined : toLocalInput(new Date().toISOString())}
              onChange={(e) => set("startTime", e.target.value)}
            />
          </Field>
          <Field label="Ends (optional)" error={errors.endTime} hint="Defaults to 3 hours after the start.">
            <input
              type="datetime-local"
              className={dtField}
              value={v.endTime}
              min={v.startTime || undefined}
              onChange={(e) => set("endTime", e.target.value)}
            />
          </Field>
        </div>

        {v.mode !== "online" && (
          <Field label="Location" error={errors.location}>
            <input
              className={fieldClass}
              value={v.location}
              maxLength={200}
              placeholder="e.g. Faculty of Science, Lecture Hall 2"
              onChange={(e) => set("location", e.target.value)}
            />
          </Field>
        )}
        {v.mode !== "physical" && (
          <Field label="Meeting link" error={errors.onlineLink}>
            <input
              className={fieldClass}
              value={v.onlineLink}
              inputMode="url"
              placeholder="https://meet.google.com/..."
              onChange={(e) => set("onlineLink", e.target.value)}
            />
          </Field>
        )}

        <Field
          label="Spots (optional)"
          error={errors.capacity}
          hint="Leave empty for unlimited. When it fills up, people can join a waitlist."
          className="sm:max-w-[220px]"
        >
          <input
            type="number"
            min={1}
            className={fieldClass}
            value={v.capacity}
            placeholder="Unlimited"
            onChange={(e) => set("capacity", e.target.value)}
          />
        </Field>

        <Field label="Description" error={errors.description}>
          <textarea
            className={cn(fieldClass, "h-32 py-2.5 resize-y leading-relaxed")}
            value={v.description}
            maxLength={2000}
            placeholder="What’s it about, who is it for, and what should people bring?"
            onChange={(e) => set("description", e.target.value)}
          />
          <span className="text-[11px] text-neutral-400 text-right tabular-nums">
            {v.description.length}/2000
          </span>
        </Field>
      </div>

      <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-neutral-200 dark:border-neutral-800">
        <GhostButton onClick={onClose} disabled={pending}>
          Cancel
        </GhostButton>
        <PrimaryButton onClick={submit} disabled={pending}>
          {pending && <Loader2 className="w-4 h-4 animate-spin" />}
          {isEdit ? "Save changes" : "Publish event"}
        </PrimaryButton>
      </div>
    </>
  );
};

export const EventFormModal = ({
  open,
  event,
  onClose,
  onSaved,
}: {
  open: boolean;
  event?: EventItem;
  onClose: () => void;
  onSaved: (event: EventItem) => void;
}) => {
  const [mode, setMode] = useState<EventFormValues["mode"] | null>(null);
  useEffect(() => {
    if (!open) setMode(null);
  }, [open]);
  const choosing = !event && !mode;
  const dot = (on: boolean) => <span className={cn("inline-block w-5 h-5 mr-3 align-middle rounded-full border", on ? "border-[#d16bcc] bg-[#a2509f]" : "border-neutral-500")} />;

  return (
    <ModalShell drawer open={open} onClose={onClose} className="max-w-2xl" zIndex="z-[60]">
      {open && choosing && (
        <div className="p-6 sm:p-8 text-sm text-neutral-500 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Add Event</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg bg-neutral-100 dark:bg-[#292929] p-2 cursor-pointer">›</button>
          </div>
          <p>{dot(true)}Step 1 of 2: Choose a format</p>
          <div className="ml-8 my-4 grid sm:grid-cols-2 gap-3 border-y border-neutral-200 dark:border-white/10 py-4">
            {(["physical", "online", "hybrid"] as const).map((m) => {
              const { icon: Icon, label } = MODE_META[m];
              return (
                <button key={m} type="button" onClick={() => setMode(m)} className="flex gap-4 rounded-xl p-4 text-left cursor-pointer hover:bg-neutral-100 dark:hover:bg-white/5">
                  <Icon className="w-6 h-6 shrink-0" />
                  <span>
                    <b className="block text-neutral-900 dark:text-white">{label}</b>
                    <span className="text-xs">{m === "physical" ? "Meet at a place on campus." : m === "online" ? "Share a meeting link." : "A venue and a meeting link."}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p>{dot(false)}Step 2 of 2: Event details</p>
        </div>
      )}
      {open && !choosing && <FormBody key={event?.id ?? "new"} initialMode={mode ?? undefined} event={event} onClose={onClose} onSaved={onSaved} />}
    </ModalShell>
  );
};
