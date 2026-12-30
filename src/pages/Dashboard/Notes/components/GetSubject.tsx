import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BookOpen, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { getSubjects } from "../api/subject.api";
import type { Subject } from "../types/Note";
import LoadingError from "../../../../components/errors/LoadingError";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../components/ui/dropdown-menu";
import AddSubjectModal from "./AddSubjects/AddSubjects";
import { PageHeader, SearchBar, EmptyPanel, CardsSkeleton, useDebounced } from "../LeafUI";
import DeleteSubject from "./delete/DeleteSubject";
import EditSubject from "./edit/EditSubject";

// Pastel folder colours: [back + tab, front]
const FOLDERS = [
  ["bg-[#dcd8f0] dark:bg-[#3a3560]", "bg-[#eeecfa] dark:bg-[#23213a]"],
  ["bg-[#cfe3f5] dark:bg-[#2a4a68]", "bg-[#e6f2fc] dark:bg-[#1a2b3d]"],
  ["bg-[#f6ddc4] dark:bg-[#634429]", "bg-[#fcefe1] dark:bg-[#372a1e]"],
  ["bg-[#cfe9d9] dark:bg-[#2b5540]", "bg-[#e6f5ec] dark:bg-[#1b3127]"],
  ["bg-[#f3d3e3] dark:bg-[#5e2f49]", "bg-[#fbe8f1] dark:bg-[#361f2c]"],
];

const SubjectsList = () => {
  const { data, isLoading, isError, refetch } = useQuery<Subject[]>({
    queryKey: ["subjects"],
    queryFn: getSubjects,
  });

  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);

  const [search, setSearch] = useState("");
  const totalUnits = data?.reduce((acc, s) => acc + Number(s.unit || 0), 0) || 0;
  const query = useDebounced(search);
  const searching = query !== search;
  const shown = data?.filter((s) => `${s.name} ${s.code}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <PageHeader title="Subjects" subtitle={data?.length ? `${data.length} enrolled, ${totalUnits} units` : "Organise your notes by the courses you take"} action={data?.length ? <AddSubjectModal /> : undefined} />
      <SearchBar value={search} onChange={setSearch} placeholder="Search subjects..." />

      {isError ? (
        <div className="mt-6">
          <LoadingError onRetry={refetch} />
        </div>
      ) : isLoading || searching ? (
        <CardsSkeleton />
      ) : data?.length === 0 ? (
        <EmptyPanel icon={BookOpen} title="No subjects yet" text="Add a course to start collecting its notes." action={<AddSubjectModal />} />
      ) : shown?.length === 0 ? (
        <EmptyPanel icon={BookOpen} title="No matching subjects" text="Try another name or course code." />
      ) : (
        <motion.div
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {shown?.map((subject, index) => {
            const [back, front] = FOLDERS[index % FOLDERS.length];

            return (
              <motion.div key={subject._id} className="relative pt-4" whileHover={{ y: -3 }}>
                <span aria-hidden="true" className={`absolute left-0 top-0 h-8 w-2/5 rounded-t-2xl ${back}`} />
                <span aria-hidden="true" className={`absolute inset-x-0 top-4 h-8 rounded-tr-2xl ${back}`} />

                <div className={`relative mt-3 rounded-2xl p-4 ${front}`}>
                  <Link
                    to={`/dashboard/notes/viewNotes/${subject._id}`}
                    aria-label={`Open ${subject.name}`}
                    className="absolute inset-0 rounded-2xl"
                  />

                  <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          aria-label={`Actions for ${subject.name}`}
                          className="relative p-1.5 rounded-full cursor-pointer bg-white/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-200 shadow-sm"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="min-w-[150px] rounded-xl bg-white dark:bg-[#1b1b1b] border border-neutral-200 dark:border-white/10 shadow-xl"
                      >
                        <DropdownMenuItem
                          className="gap-2 px-3 py-2 cursor-pointer"
                          onSelect={() => {
                            setSelectedSubject(subject);
                            setEditOpen(true);
                          }}
                        >
                          <Pencil className="w-4 h-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 px-3 py-2 cursor-pointer text-red-600 dark:text-red-400"
                          onSelect={() => {
                            setSelectedSubject(subject);
                            setDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <p className="mt-2 truncate font-mono text-sm font-medium text-neutral-900 dark:text-white">
                    {subject.name}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/5 dark:border-white/10 pt-3 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="truncate rounded-full bg-white/80 dark:bg-white/10 px-2.5 py-1 font-medium">
                      {subject.code}
                    </span>
                    <span className="shrink-0">
                      {subject.unit} {Number(subject.unit) === 1 ? "unit" : "units"} · {subject.progress}%
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {selectedSubject && (
        <>
          <EditSubject
            open={isEditOpen}
            onClose={() => setEditOpen(false)}
            subject={selectedSubject}
          />
          <DeleteSubject
            open={isDeleteOpen}
            onClose={() => setDeleteOpen(false)}
            subject={selectedSubject}
          />
        </>
      )}
    </div>
  );
};

export default SubjectsList;