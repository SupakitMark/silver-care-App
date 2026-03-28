import { motion } from "framer-motion";
import { ChevronRight, Pill, Calendar, ClipboardList, TrendingUp, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/use-profile";
import { useMedications, useTodayLogs } from "@/hooks/use-medications";
import { useAppointments } from "@/hooks/use-appointments";
import { useTasks } from "@/hooks/use-tasks";
import { useUnreadCount } from "@/hooks/use-notifications";
import { Skeleton } from "@/components/ui/skeleton";

const Dashboard = () => {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const { data: medications, isLoading: medsLoading } = useMedications();
  const { data: logs } = useTodayLogs();
  const { data: appointments, isLoading: apptsLoading } = useAppointments();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const unreadCount = useUnreadCount();

  const displayName = profile?.display_name || "there";

  // Stats
  const totalMeds = medications?.length ?? 0;
  const takenToday = logs?.filter((l) => l.status === "taken").length ?? 0;
  const adherenceRate = totalMeds > 0 ? Math.round((takenToday / totalMeds) * 100) : 0;
  const pendingTasks = tasks?.filter((t) => !t.is_completed).length ?? 0;
  const completedTasks = tasks?.filter((t) => t.is_completed).length ?? 0;
  const upcomingAppts = appointments?.length ?? 0;

  const getMedStatus = (medId: string) => {
    const log = logs?.find((l) => l.medication_id === medId);
    return log?.status ?? "upcoming";
  };

  return (
    <div className="px-5 pt-6 pb-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground mb-0.5">Welcome back!</p>
            <h1 className="text-2xl font-extrabold text-foreground">{displayName}</h1>
          </div>
          <button
            onClick={() => navigate("/notifications")}
            className="relative w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center"
          >
            <Bell size={18} className="text-foreground" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3 bg-card rounded-xl border border-border text-center">
            <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-1">
              <TrendingUp size={14} className="text-success" />
            </div>
            <p className="text-lg font-extrabold text-foreground">{adherenceRate}%</p>
            <p className="text-[10px] text-muted-foreground">Adherence</p>
          </div>
          <div className="p-3 bg-card rounded-xl border border-border text-center">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-1">
              <Calendar size={14} className="text-primary" />
            </div>
            <p className="text-lg font-extrabold text-foreground">{upcomingAppts}</p>
            <p className="text-[10px] text-muted-foreground">Appointments</p>
          </div>
          <div className="p-3 bg-card rounded-xl border border-border text-center">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center mx-auto mb-1">
              <ClipboardList size={14} className="text-accent-foreground" />
            </div>
            <p className="text-lg font-extrabold text-foreground">{pendingTasks}</p>
            <p className="text-[10px] text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Today's Medications */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-foreground">Today's Medications</h2>
            <button onClick={() => navigate("/medications")} className="text-xs text-primary font-semibold">View all</button>
          </div>
          {medsLoading ? (
            <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
          ) : medications && medications.length > 0 ? (
            <div className="space-y-3">
              {medications.slice(0, 3).map((med) => {
                const status = getMedStatus(med.id);
                return (
                  <div key={med.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
                        <Pill size={16} className="text-accent-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-card-foreground text-sm">{med.name}</p>
                        <p className="text-xs text-muted-foreground">{med.dosage} · {med.time_of_day?.slice(0, 5)}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      status === "taken" ? "bg-success text-success-foreground" :
                      status === "skipped" ? "bg-destructive text-destructive-foreground" :
                      "bg-secondary text-secondary-foreground"
                    }`}>
                      {status === "taken" ? "Taken" : status === "skipped" ? "Skipped" : "Upcoming"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 bg-card rounded-xl border border-border text-center">
              <Pill size={24} className="text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No medications yet</p>
              <button onClick={() => navigate("/medications")} className="text-xs text-primary font-semibold mt-1">Add medication</button>
            </div>
          )}
        </section>

        {/* Upcoming Appointments */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-foreground">Upcoming Appointments</h2>
            <button onClick={() => navigate("/appointments")} className="text-xs text-primary font-semibold">View all</button>
          </div>
          {apptsLoading ? (
            <Skeleton className="h-16 rounded-xl" />
          ) : appointments && appointments.length > 0 ? (
            <div className="space-y-3">
              {appointments.slice(0, 2).map((appt) => (
                <div key={appt.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
                      <Calendar size={16} className="text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-card-foreground text-sm">{appt.doctor_name}</p>
                      <p className="text-xs text-muted-foreground">{appt.appointment_date} · {appt.appointment_time?.slice(0, 5)}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-muted-foreground" />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-card rounded-xl border border-border text-center">
              <Calendar size={24} className="text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No upcoming appointments</p>
              <button onClick={() => navigate("/appointments")} className="text-xs text-primary font-semibold mt-1">Schedule one</button>
            </div>
          )}
        </section>

        {/* Tasks */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-foreground">Tasks</h2>
            <button onClick={() => navigate("/tasks")} className="text-xs text-primary font-semibold">View all</button>
          </div>
          {tasksLoading ? (
            <Skeleton className="h-16 rounded-xl" />
          ) : tasks && tasks.filter((t) => !t.is_completed).length > 0 ? (
            <div className="space-y-3">
              {tasks.filter((t) => !t.is_completed).slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center">
                      <ClipboardList size={16} className="text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-card-foreground text-sm">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {task.family_members?.name && `Assigned to: ${task.family_members.name}`}
                        {task.due_date && ` · Due: ${task.due_date}`}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-muted-foreground" />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-card rounded-xl border border-border text-center">
              <ClipboardList size={24} className="text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">All tasks completed!</p>
              <button onClick={() => navigate("/tasks")} className="text-xs text-primary font-semibold mt-1">Add task</button>
            </div>
          )}
        </section>
      </motion.div>
    </div>
  );
};

export default Dashboard;
