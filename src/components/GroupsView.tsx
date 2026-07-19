import React, { useState } from "react";
import { Folders, Plus, Calendar, MapPin, Tag, Users, Edit, Trash2, X, AlertCircle } from "lucide-react";
import { Group, Beneficiary, Settings } from "../types";

interface GroupsViewProps {
  groupsList: Group[];
  beneficiaries: Beneficiary[];
  onSave: (groupData: any) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  lang: "bn" | "en";
  settings: Settings;
}

export const GroupsView: React.FC<GroupsViewProps> = ({
  groupsList,
  beneficiaries,
  onSave,
  onDelete,
  lang,
  settings,
}) => {
  const isBn = lang === "bn";

  // Form states
  const [isOpen, setIsOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [meetingDay, setMeetingDay] = useState("Sunday");
  const [branch, setBranch] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [remarks, setRemarks] = useState("");
  const [formError, setFormError] = useState("");

  const daysOfWeek = [
    { value: "Sunday", label: isBn ? "রবিবার (Sunday)" : "Sunday" },
    { value: "Monday", label: isBn ? "সোমবার (Monday)" : "Monday" },
    { value: "Tuesday", label: isBn ? "মঙ্গলবার (Tuesday)" : "Tuesday" },
    { value: "Wednesday", label: isBn ? "বুধবার (Wednesday)" : "Wednesday" },
    { value: "Thursday", label: isBn ? "বৃহস্পতিবার (Thursday)" : "Thursday" },
    { value: "Friday", label: isBn ? "শুক্রবার (Friday)" : "Friday" },
    { value: "Saturday", label: isBn ? "শনিবার (Saturday)" : "Saturday" },
  ];

  const handleOpenAdd = () => {
    setEditingGroup(null);
    setName("");
    setCode("");
    setMeetingDay("Sunday");
    setBranch("");
    setStatus("active");
    setRemarks("");
    setFormError("");
    setIsOpen(true);
  };

  const handleOpenEdit = (group: Group) => {
    setEditingGroup(group);
    setName(group.name);
    setCode(group.code);
    setMeetingDay(group.meetingDay);
    setBranch(group.branch);
    setStatus(group.status);
    setRemarks(group.remarks || "");
    setFormError("");
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError(isBn ? "গ্রুপ বা সমিতির নাম আবশ্যক।" : "Group or Somity Name is required.");
      return;
    }
    if (!code.trim()) {
      setFormError(isBn ? "সমিতি কোড আবশ্যক।" : "Group code is required.");
      return;
    }

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      meetingDay,
      branch: branch.trim() || "Main Branch",
      status,
      remarks: remarks.trim(),
    };

    try {
      await onSave(editingGroup ? { ...payload, id: editingGroup.id } : payload);
      setIsOpen(false);
    } catch (err: any) {
      setFormError(err.message || "An error occurred while saving the group.");
    }
  };

  const handleDelete = async (id: string) => {
    const isConfirm = window.confirm(
      isBn
        ? "আপনি কি নিশ্চিতভাবে এই সমিতিটি মুছে ফেলতে চান? মনে রাখবেন, এই সমিতিতে কোনো সক্রিয় সদস্য থাকলে তা মোছা যাবে না।"
        : "Are you sure you want to delete this Group/Somity? Note: You cannot delete a group with assigned active beneficiaries."
    );
    if (!isConfirm) return;

    try {
      await onDelete(id);
    } catch (err: any) {
      alert(err.message || "Failed to delete group.");
    }
  };

  return (
    <div className="space-y-6 font-sans text-primary-text dark:text-dark-text">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sage-light/10 text-sage-accent dark:text-indigo-400 rounded-xl">
            <Folders size={24} />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-slate-800 dark:text-slate-100">
              {isBn ? "সমিতি ও গ্রুপ ব্যবস্থাপনা" : "Group & Somity Management"}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              {isBn
                ? "সুবিধাভোগীদের বিভিন্ন সাপ্তাহিক/মাসিক সমিতি বা গ্রুপে বিভক্ত এবং পর্যবেক্ষণ করুন।"
                : "Organize, inspect, and register microfinance beneficiaries in Somities or operational groups."}
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-sage-accent hover:bg-sage-dark dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
        >
          <Plus size={14} />
          {isBn ? "নতুন সমিতি যোগ করুন" : "Add New Somity"}
        </button>
      </div>

      {/* Main Groups Table Card */}
      <div className="bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 font-bold text-[10px] uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/40">
                <th className="py-3.5 px-5 font-bold">{isBn ? "আইডি" : "ID"}</th>
                <th className="py-3.5 px-5 font-bold">{isBn ? "সমিতির নাম ও কোড" : "Somity Name & Code"}</th>
                <th className="py-3.5 px-5 font-bold">{isBn ? "মিটিংয়ের দিন" : "Meeting Day"}</th>
                <th className="py-3.5 px-5 font-bold">{isBn ? "শাখা / এলাকা" : "Branch / Area"}</th>
                <th className="py-3.5 px-5 font-bold text-center">{isBn ? "মোট সদস্য" : "Active Members"}</th>
                <th className="py-3.5 px-5 font-bold">{isBn ? "অবস্থা" : "Status"}</th>
                <th className="py-3.5 px-5 font-bold">{isBn ? "মন্তব্য" : "Remarks"}</th>
                <th className="py-3.5 px-5 font-bold text-right">{isBn ? "পদক্ষেপ" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/30">
              {groupsList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 dark:text-slate-600 italic text-xs">
                    {isBn ? "সিস্টেমে কোনো সমিতি বা গ্রুপ পাওয়া যায়নি।" : "No groups or Somities found in the database."}
                  </td>
                </tr>
              ) : (
                groupsList.map((g) => {
                  const membersCount = beneficiaries.filter((b) => b.groupId === g.id).length;
                  return (
                    <tr
                      key={g.id}
                      className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                    >
                      <td className="py-4 px-5 font-mono font-bold text-slate-400 dark:text-slate-600">
                        {g.id}
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-extrabold text-slate-800 dark:text-slate-200">
                          {g.name}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold flex items-center gap-1 mt-0.5">
                          <Tag size={10} />
                          {g.code}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                          <Calendar size={12} />
                          {isBn ? g.meetingDay : g.meetingDay}
                        </div>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-600 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} className="opacity-40" />
                          {g.branch}
                        </div>
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400">
                          <Users size={11} />
                          {membersCount}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide border ${
                            g.status === "active"
                              ? "bg-green-50 text-green-700 border-green-100 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/30"
                              : "bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30"
                          }`}
                        >
                          {g.status === "active" ? (isBn ? "সক্রিয়" : "Active") : (isBn ? "নিষ্ক্রিয়" : "Inactive")}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-400 dark:text-slate-500 max-w-xs truncate italic">
                        {g.remarks || "-"}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(g)}
                            className="p-1.5 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                            title={isBn ? "সম্পাদনা" : "Edit Somity"}
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(g.id)}
                            className="p-1.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                            title={isBn ? "মুছে ফেলুন" : "Delete Somity"}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Group Form Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wide flex items-center gap-2">
                <Folders size={16} className="text-sage-accent dark:text-indigo-400" />
                {editingGroup
                  ? (isBn ? "সমিতি সংশোধন করুন" : "Edit Group/Somity")
                  : (isBn ? "নতুন সমিতি তৈরি করুন" : "Create New Group/Somity")}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400">
                  <AlertCircle size={14} className="shrink-0" />
                  <span className="font-bold">{formError}</span>
                </div>
              )}

              {/* Group Name */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "সমিতির নাম (Somity Name) *" : "Somity Name *"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isBn ? "উদা: জনতা কল্যাণ সমিতি" : "e.g., Janata Kalyan Somity"}
                  className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Group Code */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "সমিতি কোড (Code / ID) *" : "Group Code / ID *"}
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={isBn ? "উদা: JNT-01" : "e.g., JNT-01"}
                  className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Meeting Day */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "সাপ্তাহিক মিটিংয়ের দিন *" : "Weekly Meeting Day *"}
                </label>
                <select
                  value={meetingDay}
                  onChange={(e) => setMeetingDay(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  {daysOfWeek.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch / Area */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "শাখা / এলাকা (Branch / Area)" : "Branch / Area"}
                </label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder={isBn ? "উদা: উত্তরা শাখা" : "e.g., Uttara Branch"}
                  className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "কার্যক্রমের অবস্থা" : "Somity Status"}
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStatus("active")}
                    className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border ${
                      status === "active"
                        ? "bg-green-500 text-white border-green-500 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400"
                    }`}
                  >
                    {isBn ? "সক্রিয়" : "Active"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus("inactive")}
                    className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border ${
                      status === "inactive"
                        ? "bg-red-500 text-white border-red-500 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400"
                    }`}
                  >
                    {isBn ? "নিষ্ক্রিয়" : "Inactive"}
                  </button>
                </div>
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {isBn ? "মন্তব্য (Remarks)" : "Remarks"}
                </label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={isBn ? "সমিতি সংক্রান্ত অতিরিক্ত তথ্য..." : "Additional details or instructions..."}
                  rows={2}
                  className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-sage-accent hover:bg-sage-dark dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  {isBn ? "সংরক্ষণ করুন" : "Save Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
