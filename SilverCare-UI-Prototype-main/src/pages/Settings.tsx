import { motion } from "framer-motion";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useFamilyMembers } from "@/hooks/use-tasks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, LogOut, Users, Moon, Sun, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

const Settings = () => {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { data: familyMembers } = useFamilyMembers();
  const updateProfile = useUpdateProfile();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains("dark"));

  const handleEdit = () => {
    setDisplayName(profile?.display_name ?? "");
    setEditing(true);
  };

  const handleSave = async () => {
    if (!displayName.trim()) return;
    await updateProfile.mutateAsync({ display_name: displayName.trim() });
    setEditing(false);
  };

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="px-5 pt-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-extrabold text-foreground mb-6">Settings</h1>

        {/* Profile Card */}
        <section className="mb-6">
          <div className="p-5 bg-card rounded-xl border border-border">
            {isLoading ? (
              <div className="flex items-center gap-4">
                <Skeleton className="w-14 h-14 rounded-full" />
                <div><Skeleton className="w-32 h-5 mb-2" /><Skeleton className="w-48 h-3" /></div>
              </div>
            ) : editing ? (
              <div className="space-y-3">
                <label className="text-xs font-semibold text-muted-foreground">Display Name</label>
                <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="h-12 rounded-xl bg-background" />
                <div className="flex gap-2">
                  <Button onClick={handleSave} className="flex-1 h-10 rounded-xl font-bold" disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)} className="h-10 rounded-xl">Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                  <User size={24} className="text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-foreground text-lg">{profile?.display_name}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleEdit} className="rounded-xl">Edit</Button>
              </div>
            )}
          </div>
        </section>

        {/* Family Members */}
        <section className="mb-6">
          <h2 className="text-base font-bold text-foreground mb-3">Family Members</h2>
          <div className="p-4 bg-card rounded-xl border border-border">
            {familyMembers && familyMembers.length > 0 ? (
              <div className="space-y-3">
                {familyMembers.map((m) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                      <Users size={14} className="text-accent-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{m.name}</p>
                      {m.relationship && <p className="text-xs text-muted-foreground">{m.relationship}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-2">No family members added yet</p>
            )}
          </div>
        </section>

        {/* Preferences */}
        <section className="mb-6">
          <h2 className="text-base font-bold text-foreground mb-3">Preferences</h2>
          <div className="p-4 bg-card rounded-xl border border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? <Moon size={18} className="text-foreground" /> : <Sun size={18} className="text-foreground" />}
                <span className="text-sm font-medium text-card-foreground">Dark Mode</span>
              </div>
              <Switch checked={darkMode} onCheckedChange={toggleDarkMode} />
            </div>
          </div>
        </section>

        {/* Sign Out */}
        <Button variant="outline" onClick={handleSignOut} className="w-full h-12 rounded-xl font-bold text-destructive border-destructive/30 hover:bg-destructive/10">
          <LogOut size={16} className="mr-2" /> Sign Out
        </Button>

        <p className="text-center text-xs text-muted-foreground mt-6 mb-4">SilverCare v1.0.0</p>
      </motion.div>
    </div>
  );
};

export default Settings;
