import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  Users, GraduationCap, Building2, TrendingUp, LogOut, Bell, Plus,
  Megaphone, Calendar, Upload, Pencil, Trash2, Image as ImageIcon,
  ClipboardList, ToggleLeft, ToggleRight, Download, FileDown, Search,
} from "lucide-react";
import { supabase } from "@/supabaseClient";
import { createNews, deleteNews, fetchNews, NewsItem, updateNews } from "@/lib/newsService";
import { fetchRecentStudents, Student } from "@/lib/studentsService";
import {
  fetchAllRequirements, createRequirement, updateRequirement,
  deleteRequirement, toggleRequirementStatus,
  Requirement, RequirementCategory, RequirementPayload,
} from "@/lib/requirementsService";

// ── Application type ─────────────────────────────────────────────────────────
type Application = {
  id: string;
  name: string;
  mobile_number?: string;
  phone?: string;
  email?: string;
  date_of_birth?: string;
  dob?: string;
  preferred_course?: string;
  course?: string;
  address?: string;
  photo_url?: string;
  aadhar_url?: string;
  marksheet_10_url?: string;
  marksheet_12_url?: string;
  created_at?: string;
};

const fetchApplications = async (): Promise<Application[]> => {
  const { data, error } = await supabase
    .from("admissions_applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
};

const fetchFileBlob = async (url: string): Promise<Blob | null> => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.blob();
  } catch { return null; }
};

const fileExt = (url: string) => {
  const m = url.split("?")[0].match(/\.(\w+)$/);
  return m ? "." + m[1] : ".jpg";
};

const formatDateDisplay = (date?: Date) =>
  date ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date) : "";
const formatDateInput = (date?: Date) =>
  date ? date.toISOString().split("T")[0] : "";

const AdminDashboard = () => {
  const { user, logout, createAdmin } = useAuth();
  const queryClient = useQueryClient();

  // ── News state ───────────────────────────────────────────────────────────────
  const [formState, setFormState] = useState({ title: "", description: "", publishedAt: formatDateInput(new Date()) });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // ── Admin state ──────────────────────────────────────────────────────────────
  const [adminForm, setAdminForm] = useState({ name: "", email: "", password: "" });
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);

  // ── Requirements state ───────────────────────────────────────────────────────
  const emptyReqForm = (): RequirementPayload => ({
    title: "", category: "Job", description: "",
    lastDate: new Date(), active: true, documentFile: null, existingDocumentUrl: undefined,
  });
  const [reqForm, setReqForm] = useState<RequirementPayload>(emptyReqForm());
  const [editingReqId, setEditingReqId] = useState<string | null>(null);
  const [reqDocFile, setReqDocFile] = useState<File | null>(null);

  // ── Applications state ───────────────────────────────────────────────────────
  const [appSearch, setAppSearch] = useState("");
  const [appCourse, setAppCourse] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // ── Queries ──────────────────────────────────────────────────────────────────
  const { data: newsItems = [], isLoading: isNewsLoading } = useQuery<NewsItem[]>({ queryKey: ["news"], queryFn: fetchNews });
  const { data: students = [], isLoading: isStudentsLoading } = useQuery<Student[]>({ queryKey: ["students_recent"], queryFn: fetchRecentStudents });
  const { data: requirements = [], isLoading: isReqLoading } = useQuery<Requirement[]>({ queryKey: ["requirements_all"], queryFn: fetchAllRequirements });
  const { data: applications = [], isLoading: isAppsLoading } = useQuery<Application[]>({ queryKey: ["applications_all"], queryFn: fetchApplications });

  const filteredApps = useMemo(() => {
    const q = appSearch.toLowerCase();
    return applications.filter((r) => {
      const matchQ = !q || (r.name||"").toLowerCase().includes(q) || (r.email||"").toLowerCase().includes(q);
      const course = r.preferred_course || r.course || "";
      const matchC = !appCourse || course === appCourse;
      return matchQ && matchC;
    });
  }, [applications, appSearch, appCourse]);

  const appCourses = useMemo(() =>
    [...new Set(applications.map((r) => r.preferred_course || r.course || "").filter(Boolean))],
    [applications]
  );

  // ── News mutations ───────────────────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: createNews,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["news"] }); resetForm(); toast.success("News item published."); },
    onError: (e: any) => toast.error(e?.message || "Failed to publish news."),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload, existing }: { id: string; payload: Parameters<typeof updateNews>[1]; existing?: NewsItem }) => updateNews(id, payload, existing),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["news"] }); resetForm(); toast.success("News item updated."); },
    onError: (e: any) => toast.error(e?.message || "Failed to update news."),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteNews,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["news"] }); toast.success("News item deleted."); },
    onError: (e: any) => toast.error(e?.message || "Failed to delete news."),
  });
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const resetForm = () => { setFormState({ title: "", description: "", publishedAt: formatDateInput(new Date()) }); setEditingId(null); setFile(null); };
  const startEdit = (item: NewsItem) => { setEditingId(item.id); setFormState({ title: item.title, description: item.description, publishedAt: formatDateInput(item.publishedAt) }); setFile(null); };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.description.trim()) return;
    const payload = { title: formState.title.trim(), description: formState.description.trim(), publishedAt: formState.publishedAt ? new Date(formState.publishedAt) : new Date(), imageFile: file };
    if (editingId) { const existing = newsItems.find((n) => n.id === editingId); updateMutation.mutate({ id: editingId, payload, existing }); }
    else createMutation.mutate(payload);
  };

  // ── Requirements mutations ───────────────────────────────────────────────────
  const createReqMutation = useMutation({
    mutationFn: createRequirement,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["requirements_all"] }); queryClient.invalidateQueries({ queryKey: ["requirements_active"] }); resetReqForm(); toast.success("Requirement posted."); },
    onError: (e: any) => toast.error(e?.message || "Failed to post requirement."),
  });
  const updateReqMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RequirementPayload }) => updateRequirement(id, payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["requirements_all"] }); queryClient.invalidateQueries({ queryKey: ["requirements_active"] }); resetReqForm(); toast.success("Requirement updated."); },
    onError: (e: any) => toast.error(e?.message || "Failed to update requirement."),
  });
  const deleteReqMutation = useMutation({
    mutationFn: deleteRequirement,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["requirements_all"] }); queryClient.invalidateQueries({ queryKey: ["requirements_active"] }); toast.success("Requirement deleted."); },
    onError: (e: any) => toast.error(e?.message || "Failed to delete requirement."),
  });
  const toggleReqMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => toggleRequirementStatus(id, active),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["requirements_all"] }); queryClient.invalidateQueries({ queryKey: ["requirements_active"] }); },
    onError: (e: any) => toast.error(e?.message || "Failed to toggle status."),
  });
  const isReqSubmitting = createReqMutation.isPending || updateReqMutation.isPending;

  const resetReqForm = () => { setReqForm(emptyReqForm()); setEditingReqId(null); setReqDocFile(null); };
  const startEditReq = (req: Requirement) => {
    setEditingReqId(req.id); setReqDocFile(null);
    setReqForm({ title: req.title, category: req.category, description: req.description, lastDate: req.lastDate, active: req.active, documentFile: null, existingDocumentUrl: req.documentUrl });
  };
  const handleReqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqForm.title.trim() || !reqForm.description.trim()) return;
    const payload: RequirementPayload = { ...reqForm, documentFile: reqDocFile };
    if (editingReqId) updateReqMutation.mutate({ id: editingReqId, payload });
    else createReqMutation.mutate(payload);
  };

  // ── Admin creation ───────────────────────────────────────────────────────────
  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminForm.name.trim() || !adminForm.email.trim() || adminForm.password.length < 6) return;
    setIsCreatingAdmin(true);
    const ok = await createAdmin({ name: adminForm.name.trim(), email: adminForm.email.trim(), password: adminForm.password });
    setIsCreatingAdmin(false);
    if (ok) setAdminForm({ name: "", email: "", password: "" });
  };

  // ── CSV Export ───────────────────────────────────────────────────────────────
  const exportCSV = () => {
    if (!applications.length) { toast.error("No data to export."); return; }
    const headers = ["Name","Mobile","Email","DOB","Course","Address","Photo URL","Aadhar URL","10th URL","12th URL","Registration Date"];
    const rows = applications.map((r) => [
      r.name||"", r.mobile_number||r.phone||"", r.email||"",
      r.date_of_birth||r.dob||"", r.preferred_course||r.course||"", r.address||"",
      r.photo_url||"", r.aadhar_url||"", r.marksheet_10_url||"", r.marksheet_12_url||"",
      r.created_at ? new Date(r.created_at).toLocaleDateString("en-IN") : "",
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`));
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `applications_${new Date().toISOString().slice(0,10)}.csv`);
    toast.success("CSV downloaded.");
  };

  // ── Single student ZIP ───────────────────────────────────────────────────────
  const downloadStudentZip = async (r: Application) => {
    const zip = new JSZip();
    const name = (r.name||"student").replace(/\s+/g,"_");
    const phone = r.mobile_number||r.phone||"unknown";
    const folder = zip.folder(`${name}_${phone}`)!;
    const files = [
      { key: "passport_photo", url: r.photo_url },
      { key: "aadhar_card",    url: r.aadhar_url },
      { key: "marksheet_10th", url: r.marksheet_10_url },
      { key: "marksheet_12th", url: r.marksheet_12_url },
    ];
    for (const f of files) {
      if (!f.url) continue;
      const blob = await fetchFileBlob(f.url);
      if (blob) folder.file(f.key + fileExt(f.url), blob);
    }
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${name}_docs.zip`);
    toast.success("ZIP downloaded.");
  };

  // ── All students ZIP ─────────────────────────────────────────────────────────
  const downloadAllZip = async () => {
    if (!applications.length) { toast.error("No applications found."); return; }
    toast.info("Preparing ZIP… please wait.");
    const zip = new JSZip();
    for (const r of applications) {
      const name = (r.name||"student").replace(/\s+/g,"_");
      const phone = r.mobile_number||r.phone||"unknown";
      const folder = zip.folder(`${name}_${phone}`)!;
      const files = [
        { key: "passport_photo", url: r.photo_url },
        { key: "aadhar_card",    url: r.aadhar_url },
        { key: "marksheet_10th", url: r.marksheet_10_url },
        { key: "marksheet_12th", url: r.marksheet_12_url },
      ];
      for (const f of files) {
        if (!f.url) continue;
        const blob = await fetchFileBlob(f.url);
        if (blob) folder.file(f.key + fileExt(f.url), blob);
      }
    }
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `all_applications_${new Date().toISOString().slice(0,10)}.zip`);
    toast.success("All documents ZIP downloaded.");
  };

  const stats = useMemo(() => [
    { label: "Total Students", value: "1,248", icon: Users, change: "+12%", positive: true },
    { label: "Active Faculty", value: "86", icon: GraduationCap, change: "+2%", positive: true },
    { label: "Departments", value: "7", icon: Building2, change: "0%", positive: true },
    { label: "Revenue/Funds", value: "₹45.2L", icon: TrendingUp, change: "+15%", positive: true },
  ], []);

  return (
    <div className="min-h-screen bg-secondary pt-24 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-4 border-navy flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-navy/10 rounded-xl flex items-center justify-center shadow-sm">
              <Building2 className="w-8 h-8 text-navy" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy">Admin Control Panel</h1>
              <p className="text-muted-foreground">Logged in as: {user?.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/gallery" className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-navy hover:bg-secondary transition-colors bg-white font-medium shadow-sm text-sm">
              🖼️ Manage Gallery
            </Link>
            <button className="p-2 border border-border rounded-lg text-navy hover:bg-secondary transition-colors bg-white"><Bell className="w-5 h-5" /></button>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition-colors bg-white font-medium">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="glass-card p-6 rounded-xl shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-navy rounded-lg text-vibrant-gold"><stat.icon className="w-6 h-6" /></div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.positive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{stat.change}</span>
              </div>
              <div>
                <p className="text-3xl font-bold text-navy">{stat.value}</p>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Students + Admin Management */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-navy">Recent Student Registrations</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-secondary/50 text-muted-foreground text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold">Name</th>
                    <th className="p-4 font-semibold">Enrollment</th>
                    <th className="p-4 font-semibold">Course</th>
                    <th className="p-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {isStudentsLoading && <tr><td colSpan={4} className="p-4 text-muted-foreground">Loading...</td></tr>}
                  {!isStudentsLoading && students.length === 0 && <tr><td colSpan={4} className="p-4 text-muted-foreground">No student registrations yet.</td></tr>}
                  {!isStudentsLoading && students.map((student) => (
                    <tr key={student.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                      <td className="p-4 font-medium text-navy">{student.name}</td>
                      <td className="p-4 text-muted-foreground">{student.enrollmentNumber || "-"}</td>
                      <td className="p-4 text-muted-foreground">{student.course || "-"}</td>
                      <td className="p-4"><span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
            <h3 className="text-lg font-bold text-navy mb-2">Admin Management</h3>
            <p className="text-xs text-muted-foreground mb-4">Create a new admin login.</p>
            <form className="space-y-3" onSubmit={handleCreateAdmin}>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Full Name</label>
                <input value={adminForm.name} onChange={(e) => setAdminForm((s) => ({ ...s, name: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/40 focus:outline-none focus:ring-2 focus:ring-vibrant-gold text-sm" placeholder="Admin name" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Email</label>
                <input type="email" value={adminForm.email} onChange={(e) => setAdminForm((s) => ({ ...s, email: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/40 focus:outline-none focus:ring-2 focus:ring-vibrant-gold text-sm" placeholder="admin@example.com" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Password</label>
                <input type="password" value={adminForm.password} onChange={(e) => setAdminForm((s) => ({ ...s, password: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-secondary/40 focus:outline-none focus:ring-2 focus:ring-vibrant-gold text-sm" placeholder="At least 6 characters" required minLength={6} />
              </div>
              <button type="submit" disabled={isCreatingAdmin} className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-navy text-white text-sm font-semibold hover:bg-navy/90 disabled:opacity-70 transition-colors">
                {isCreatingAdmin ? "Creating admin..." : <><span>Create Admin</span><Plus className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        </div>

        {/* News Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">News & Updates</p>
                <h3 className="text-xl font-bold text-navy">{editingId ? "Edit news item" : "Add news item"}</h3>
              </div>
              {editingId && <button onClick={resetForm} className="text-sm font-medium text-vibrant-gold hover:text-navy">Cancel edit</button>}
            </div>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Title</label>
                <input value={formState.title} onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold" placeholder="Headline" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Short Description</label>
                <textarea value={formState.description} onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold min-h-[100px]" placeholder="Key details" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1">Publish Date</label>
                  <input type="date" value={formState.publishedAt} onChange={(e) => setFormState((s) => ({ ...s, publishedAt: e.target.value }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1">Image (optional)</label>
                  <label className="flex items-center gap-2 px-4 py-3 rounded-lg border border-dashed border-border bg-secondary/40 cursor-pointer hover:border-vibrant-gold transition-colors">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground truncate">{file ? file.name : "Upload image"}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-navy text-white font-semibold hover:bg-navy/90 transition-colors disabled:opacity-60">
                {isSubmitting ? "Saving..." : editingId ? "Update News" : "Publish News"}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-navy">Published items</h3>
              {isNewsLoading && <span className="text-sm text-muted-foreground">Loading...</span>}
            </div>
            {isNewsLoading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="p-4 rounded-lg border border-border bg-secondary/40 animate-pulse h-24" />)}</div>}
            {!isNewsLoading && newsItems.length === 0 && (
              <div className="p-4 rounded-lg border border-dashed border-border text-center text-muted-foreground">
                <Megaphone className="w-5 h-5 mx-auto mb-2" /> No news published yet.
              </div>
            )}
            {!isNewsLoading && newsItems.length > 0 && (
              <div className="space-y-4">
                {newsItems.map((item) => (
                  <div key={item.id} className="border border-border rounded-lg p-4 flex gap-4 items-start bg-secondary/30">
                    <div className="w-14 h-14 rounded-lg bg-white flex items-center justify-center border border-border overflow-hidden">
                      {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1"><Calendar className="w-4 h-4" /><span>{formatDateDisplay(item.publishedAt)}</span></div>
                      <p className="text-navy font-semibold leading-tight">{item.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(item)} className="p-2 rounded-lg border border-border hover:bg-white transition-colors" title="Edit"><Pencil className="w-4 h-4 text-navy" /></button>
                      <button onClick={() => deleteMutation.mutate(item)} className="p-2 rounded-lg border border-red-200 hover:bg-red-50 transition-colors" title="Delete" disabled={deleteMutation.isPending}><Trash2 className="w-4 h-4 text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Requirements Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Notices & Openings</p>
                <h3 className="text-xl font-bold text-navy flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-vibrant-gold" />
                  {editingReqId ? "Edit Requirement" : "Add Requirement"}
                </h3>
              </div>
              {editingReqId && <button onClick={resetReqForm} className="text-sm font-medium text-vibrant-gold hover:text-navy">Cancel edit</button>}
            </div>

            <form className="space-y-4" onSubmit={handleReqSubmit}>
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Title</label>
                <input value={reqForm.title} onChange={(e) => setReqForm((s) => ({ ...s, title: e.target.value }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold" placeholder="e.g. Teaching Staff Required" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1">Category</label>
                  <select value={reqForm.category} onChange={(e) => setReqForm((s) => ({ ...s, category: e.target.value as RequirementCategory }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold">
                    {(["Job", "Admission", "Tender", "Notice", "Other"] as RequirementCategory[]).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Full Description</label>
                <textarea value={reqForm.description} onChange={(e) => setReqForm((s) => ({ ...s, description: e.target.value }))} className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold min-h-[120px]" placeholder="Detailed description, eligibility, contact info..." required />
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Attach Document (Optional)</label>
                <label className="flex items-center gap-3 px-4 py-3 rounded-lg border border-dashed border-border bg-secondary/40 cursor-pointer hover:border-vibrant-gold hover:bg-secondary/70 transition-colors">
                  <Upload className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground truncate">
                    {reqDocFile ? reqDocFile.name : reqForm.existingDocumentUrl ? "Replace existing document" : "Choose file..."}
                  </span>
                  <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setReqDocFile(e.target.files?.[0] || null)} />
                </label>
                <p className="text-xs text-muted-foreground mt-1">Upload official notice or circular (PDF/DOC, max 5MB)</p>
                {reqForm.existingDocumentUrl && !reqDocFile && (
                  <a href={reqForm.existingDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-vibrant-gold underline mt-1 inline-block">View current document</a>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setReqForm((s) => ({ ...s, active: !s.active }))} className="flex items-center gap-2 text-sm font-semibold text-navy">
                  {reqForm.active ? <ToggleRight className="w-6 h-6 text-green-500" /> : <ToggleLeft className="w-6 h-6 text-gray-400" />}
                  Status: {reqForm.active ? "Active" : "Inactive"}
                </button>
              </div>

              <button type="submit" disabled={isReqSubmitting} className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-navy text-white font-semibold hover:bg-navy/90 transition-colors disabled:opacity-60">
                {isReqSubmitting ? "Saving..." : editingReqId ? "Update Requirement" : "Post Requirement"}
              </button>
            </form>
          </div>

          {/* List */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-navy">All Requirements</h3>
              {isReqLoading && <span className="text-sm text-muted-foreground">Loading...</span>}
            </div>
            {!isReqLoading && requirements.length === 0 && (
              <div className="p-4 rounded-lg border border-dashed border-border text-center text-muted-foreground">
                <ClipboardList className="w-5 h-5 mx-auto mb-2" /> No requirements posted yet.
              </div>
            )}
            {!isReqLoading && requirements.length > 0 && (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {requirements.map((req) => (
                  <div key={req.id} className="border border-border rounded-lg p-4 bg-secondary/20 flex gap-3 items-start">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-bold text-navy">{req.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${req.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{req.active ? "Active" : "Inactive"}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">{req.category}</span>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Last Date: {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(req.lastDate)}
                      </p>
                      {req.documentUrl && (
                        <a href={req.documentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-vibrant-gold underline mt-1 inline-block">View Document</a>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => toggleReqMutation.mutate({ id: req.id, active: !req.active })} className="p-2 rounded-lg border border-border hover:bg-white transition-colors" title={req.active ? "Deactivate" : "Activate"}>
                        {req.active ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4 text-gray-400" />}
                      </button>
                      <button onClick={() => startEditReq(req)} className="p-2 rounded-lg border border-border hover:bg-white transition-colors" title="Edit"><Pencil className="w-4 h-4 text-navy" /></button>
                      <button onClick={() => deleteReqMutation.mutate(req.id)} className="p-2 rounded-lg border border-red-200 hover:bg-red-50 transition-colors" title="Delete" disabled={deleteReqMutation.isPending}><Trash2 className="w-4 h-4 text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Student Applications */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          {/* Section header */}
          <div className="p-5 border-b border-border bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-navy flex items-center gap-2">
                <Users className="w-5 h-5 text-vibrant-gold" /> Student Applications
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Total: {applications.length}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportCSV} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-vibrant-gold text-navy text-sm font-bold hover:opacity-90 transition-opacity">
                <FileDown className="w-4 h-4" /> Export CSV
              </button>
              <button onClick={downloadAllZip} className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-sm font-bold hover:bg-navy/90 transition-colors">
                <Download className="w-4 h-4" /> Download All ZIP
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="px-5 py-3 border-b border-border flex flex-wrap gap-3 bg-secondary/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Search name or email…"
                className="pl-9 pr-4 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-vibrant-gold w-56"
              />
            </div>
            <select
              value={appCourse}
              onChange={(e) => setAppCourse(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-vibrant-gold"
            >
              <option value="">All Courses</option>
              {appCourses.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {isAppsLoading && (
              <div className="p-8 text-center text-muted-foreground text-sm">Loading applications…</div>
            )}
            {!isAppsLoading && filteredApps.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">No applications found.</div>
            )}
            {!isAppsLoading && filteredApps.length > 0 && (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/50 text-muted-foreground text-xs uppercase tracking-wider">
                    <th className="p-3 font-semibold">#</th>
                    <th className="p-3 font-semibold">Name</th>
                    <th className="p-3 font-semibold">Mobile</th>
                    <th className="p-3 font-semibold">Email</th>
                    <th className="p-3 font-semibold">DOB</th>
                    <th className="p-3 font-semibold">Course</th>
                    <th className="p-3 font-semibold">Address</th>
                    <th className="p-3 font-semibold">Photo</th>
                    <th className="p-3 font-semibold">Aadhar</th>
                    <th className="p-3 font-semibold">10th</th>
                    <th className="p-3 font-semibold">12th</th>
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApps.map((r, i) => {
                    const phone = r.mobile_number || r.phone || "—";
                    const dob   = r.date_of_birth || r.dob || "—";
                    const course = r.preferred_course || r.course || "—";
                    const date  = r.created_at ? new Date(r.created_at).toLocaleDateString("en-IN") : "—";
                    return (
                      <tr key={r.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                        <td className="p-3 text-muted-foreground">{i + 1}</td>
                        <td className="p-3 font-semibold text-navy whitespace-nowrap">{r.name || "—"}</td>
                        <td className="p-3 whitespace-nowrap">{phone}</td>
                        <td className="p-3 text-xs text-muted-foreground max-w-[140px] truncate">{r.email || "—"}</td>
                        <td className="p-3 whitespace-nowrap">{dob}</td>
                        <td className="p-3 whitespace-nowrap">{course}</td>
                        <td className="p-3 text-xs text-muted-foreground max-w-[120px] truncate">{r.address || "—"}</td>
                        <td className="p-3">
                          {r.photo_url
                            ? <img src={r.photo_url} alt="photo" onClick={() => setLightboxUrl(r.photo_url!)}
                                className="w-10 h-10 rounded-lg object-cover border border-border cursor-pointer hover:scale-110 transition-transform"
                                onError={(e) => (e.currentTarget.style.display = "none")} />
                            : <span className="text-muted-foreground text-xs">—</span>}
                        </td>
                        <td className="p-3">
                          {r.aadhar_url
                            ? <a href={r.aadhar_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 hover:underline">View</a>
                            : <span className="text-muted-foreground text-xs">—</span>}
                        </td>
                        <td className="p-3">
                          {r.marksheet_10_url
                            ? <a href={r.marksheet_10_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 hover:underline">View</a>
                            : <span className="text-muted-foreground text-xs">—</span>}
                        </td>
                        <td className="p-3">
                          {r.marksheet_12_url
                            ? <a href={r.marksheet_12_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 hover:underline">View</a>
                            : <span className="text-muted-foreground text-xs">—</span>}
                        </td>
                        <td className="p-3 text-xs whitespace-nowrap">{date}</td>
                        <td className="p-3">
                          <button
                            onClick={() => downloadStudentZip(r)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy/90 transition-colors whitespace-nowrap"
                          >
                            <Download className="w-3 h-3" /> ZIP
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <img
            src={lightboxUrl}
            alt="Document"
            className="max-w-full max-h-[88vh] rounded-xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-6 text-white text-3xl font-bold leading-none hover:text-gray-300"
          >✕</button>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
