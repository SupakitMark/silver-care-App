import { motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { CalendarDays, ChevronRight, Plus, Trash2, Loader2 } from "lucide-react";
import { useAppointments, useAddAppointment, useDeleteAppointment } from "@/hooks/use-appointments";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const Appointments = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { data: appointments, isLoading } = useAppointments();
  const addAppt = useAddAppointment();
  const deleteAppt = useDeleteAppointment();

  const [open, setOpen] = useState(false);
  const [doctor, setDoctor] = useState("");
  const [apptDate, setApptDate] = useState("");
  const [apptTime, setApptTime] = useState("09:00");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const handleAdd = async () => {
    if (!doctor.trim() || !apptDate) return;
    await addAppt.mutateAsync({
      doctor_name: doctor.trim(),
      appointment_date: apptDate,
      appointment_time: apptTime,
      location,
      notes,
    });
    setDoctor(""); setApptDate(""); setApptTime("09:00"); setLocation(""); setNotes(""); setOpen(false);
  };

  return (
    <div className="px-5 pt-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-extrabold text-foreground">Appointments</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button className="w-9 h-9 rounded-full bg-primary flex items-center justify-center">
                <Plus size={18} className="text-primary-foreground" />
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Appointment</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Doctor *</label>
                  <Input placeholder="Dr. Smith" value={doctor} onChange={(e) => setDoctor(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Date *</label>
                  <Input type="date" value={apptDate} onChange={(e) => setApptDate(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Time</label>
                  <Input type="time" value={apptTime} onChange={(e) => setApptTime(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Location</label>
                  <Input placeholder="Hospital name, room" value={location} onChange={(e) => setLocation(e.target.value)} className="h-12 rounded-xl bg-card" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Notes</label>
                  <Textarea placeholder="Any notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="rounded-xl bg-card" />
                </div>
                <Button onClick={handleAdd} className="w-full h-12 rounded-xl font-bold" disabled={addAppt.isPending}>
                  {addAppt.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add Appointment"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card rounded-xl border border-border p-3 mb-6">
          <Calendar mode="single" selected={date} onSelect={setDate} className="w-full" />
        </div>

        <h2 className="text-base font-bold text-foreground mb-3">Upcoming</h2>
        {isLoading ? (
          <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : appointments && appointments.length > 0 ? (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
                    <CalendarDays size={16} className="text-accent-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground text-sm">{appt.doctor_name}</p>
                    <p className="text-xs text-muted-foreground">{appt.appointment_date} · {appt.appointment_time?.slice(0, 5)}</p>
                    {appt.location && <p className="text-xs text-muted-foreground">{appt.location}</p>}
                  </div>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete appointment?</AlertDialogTitle>
                      <AlertDialogDescription>This will permanently delete this appointment.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteAppt.mutate(appt.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4">
              <CalendarDays size={28} className="text-accent-foreground" />
            </div>
            <p className="text-base font-semibold text-foreground mb-1">No upcoming appointments</p>
            <p className="text-sm text-muted-foreground">Tap + to schedule one</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Appointments;
