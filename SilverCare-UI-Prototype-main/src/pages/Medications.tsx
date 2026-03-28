import { motion } from "framer-motion";
import { Pill, Check, X, Plus, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { useMedications, useTodayLogs, useAddMedication, useDeleteMedication, useLogMedication } from "@/hooks/use-medications";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Medications = () => {
  const { data: meds, isLoading } = useMedications();
  const { data: logs } = useTodayLogs();
  const addMed = useAddMedication();
  const deleteMed = useDeleteMedication();
  const logMed = useLogMedication();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("08:00");
  const [notes, setNotes] = useState("");

  const getStatus = (medId: string) => {
    const log = logs?.find((l) => l.medication_id === medId);
    return log?.status ?? "upcoming";
  };

  const handleAdd = async () => {
    if (!name.trim()) return;
    await addMed.mutateAsync({ name: name.trim(), dosage, frequency: "daily", time_of_day: time, notes });
    setName(""); setDosage(""); setTime("08:00"); setNotes(""); setOpen(false);
  };

  return (
    <div className="px-5 pt-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-foreground">Medications</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
                <Plus size={18} className="text-primary-foreground" />
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Medication</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Name *</label>
                  <Input placeholder="e.g. Aspirin" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Dosage</label>
                  <Input placeholder="e.g. 100mg" value={dosage} onChange={(e) => setDosage(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Time</label>
                  <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Notes</label>
                  <Input placeholder="Take with food" value={notes} onChange={(e) => setNotes(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <Button onClick={handleAdd} className="w-full h-12 rounded-xl font-bold" disabled={addMed.isPending}>
                  {addMed.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add Medication"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : meds && meds.length > 0 ? (
          <div className="space-y-3">
            {meds.map((med) => {
              const status = getStatus(med.id);
              return (
                <div key={med.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                      <Pill size={18} className="text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-card-foreground text-sm">{med.name}</p>
                      <p className="text-xs text-muted-foreground">{med.dosage} · {med.time_of_day?.slice(0, 5)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => logMed.mutate({ medication_id: med.id, status: "taken" })}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                        status === "taken" ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Check size={16} />
                    </button>
                    <button
                      onClick={() => logMed.mutate({ medication_id: med.id, status: "skipped" })}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                        status === "skipped" ? "bg-destructive text-destructive-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <X size={16} />
                    </button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button className="w-9 h-9 rounded-full flex items-center justify-center bg-muted text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete {med.name}?</AlertDialogTitle>
                          <AlertDialogDescription>This will remove the medication from your list.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMed.mutate(med.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4">
              <Pill size={28} className="text-accent-foreground" />
            </div>
            <p className="text-base font-semibold text-foreground mb-1">No medications yet</p>
            <p className="text-sm text-muted-foreground mb-4">Tap the + button to add your first medication</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Medications;
