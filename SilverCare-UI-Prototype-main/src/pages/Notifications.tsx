import { motion } from "framer-motion";
import { useNotifications, useMarkRead, useMarkAllRead, AppNotification } from "@/hooks/use-notifications";
import { Bell, Pill, Calendar, ClipboardList, Info, CheckCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const iconMap = {
  medication: Pill,
  appointment: Calendar,
  task: ClipboardList,
  info: Info,
};

const Notifications = () => {
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0;

  return (
    <div className="px-5 pt-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-foreground">Notifications</h1>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => markAllRead.mutate()} className="text-xs text-primary">
              <CheckCheck size={14} className="mr-1" /> Mark all read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const Icon = iconMap[notif.type] || Info;
              return (
                <button
                  key={notif.id}
                  onClick={() => !notif.is_read && markRead.mutate(notif.id)}
                  className={`w-full text-left flex items-start gap-3 p-4 bg-card rounded-xl border transition-colors ${
                    notif.is_read ? "border-border opacity-60" : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    notif.is_read ? "bg-muted" : "bg-accent"
                  }`}>
                    <Icon size={16} className={notif.is_read ? "text-muted-foreground" : "text-accent-foreground"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-card-foreground text-sm">{notif.title}</p>
                    {notif.message && <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>}
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(notif.created_at).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {!notif.is_read && (
                    <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4">
              <Bell size={28} className="text-accent-foreground" />
            </div>
            <p className="text-base font-semibold text-foreground mb-1">No notifications</p>
            <p className="text-sm text-muted-foreground">You're all caught up!</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Notifications;
