import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetDashboardSummary,
  getGetDashboardSummaryQueryKey,
  useEmergencyStop,
  useEmergencyResume,
  useGetRecentLogs,
  useGetUserProfile,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TelegramWizard } from "@/components/TelegramWizard";
import {
  AlertTriangle,
  Play,
  Activity,
  Users,
  MessageSquare,
  ShieldAlert,
  Bot,
  Link2,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Link } from "wouter";

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [wizardOpen, setWizardOpen] = useState(false);

  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: recentLogs, isLoading: isLoadingLogs } = useGetRecentLogs({ query: { limit: 5 } });
  const { data: profile } = useGetUserProfile();

  const stopMutation = useEmergencyStop();
  const resumeMutation = useEmergencyResume();

  const isConnected = !!profile?.telegramBotToken;

  const handleStop = () => {
    stopMutation.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() }),
    });
  };

  const handleResume = () => {
    resumeMutation.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() }),
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Telegram connection banner */}
      {!isConnected && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 p-6 text-white shadow-lg">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />
          <div className="relative flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
                <Bot size={28} />
              </div>
              <div>
                <h2 className="text-xl font-bold">ابدأ رحلتك مع المساعد الذكي</h2>
                <p className="text-blue-100 text-sm mt-1">
                  قم بربط بوتك على تليجرام لتفعيل الردود التلقائية الذكية
                </p>
              </div>
            </div>
            <Button
              onClick={() => setWizardOpen(true)}
              size="lg"
              className="bg-white text-blue-700 hover:bg-blue-50 font-bold gap-2 shrink-0 shadow-md"
            >
              <Link2 size={18} />
              ربط تليجرام الآن
            </Button>
          </div>

          <div className="relative flex gap-4 mt-5 flex-wrap">
            {[
              { icon: Sparkles, text: "ردود ذكية بلهجتك" },
              { icon: ShieldAlert, text: "حماية من المواضيع الحساسة" },
              { icon: Activity, text: "سجل كامل للمحادثات" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm bg-white/15 px-3 py-1.5 rounded-full">
                <Icon size={14} />
                {text}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connected status bar */}
      {isConnected && (
        <div className="flex items-center justify-between p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-sm text-emerald-700 dark:text-emerald-400">تليجرام مرتبط بنجاح</p>
              <p className="text-xs text-muted-foreground">مساعدك يعمل ويستقبل الرسائل</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setWizardOpen(true)} className="gap-2 text-xs">
            <Link2 size={13} />
            تعديل الربط
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">لوحة القيادة</h1>
          <p className="text-muted-foreground mt-1">نظرة عامة على حالة مساعدك الذكي</p>
        </div>

        {isLoadingSummary ? (
          <Skeleton className="h-10 w-36" />
        ) : summary?.isEmergencyStopped ? (
          <Button onClick={handleResume} disabled={resumeMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
            <Play size={16} />
            استئناف الرد
          </Button>
        ) : (
          <Button onClick={handleStop} disabled={stopMutation.isPending} variant="destructive" className="gap-2">
            <AlertTriangle size={16} />
            إيقاف طوارئ
          </Button>
        )}
      </div>

      {/* Stats */}
      {isLoadingSummary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-medium text-muted-foreground">حالة المساعد</CardTitle>
              <Bot className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="text-2xl font-bold">
                {summary.isEmergencyStopped ? "متوقف" : (summary.isActive ? "نشط" : "جاهز")}
              </div>
              <Badge
                variant={summary.isEmergencyStopped ? "destructive" : summary.isActive ? "default" : "secondary"}
                className="text-[10px] mt-1.5"
              >
                {summary.isEmergencyStopped ? "إيقاف طوارئ" : summary.isActive ? "يعمل" : "في الانتظار"}
              </Badge>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-medium text-muted-foreground">جهات الاتصال</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="text-2xl font-bold">{summary.totalContacts}</div>
              <p className="text-xs text-muted-foreground mt-1">{summary.activeContactsCount} نشطة</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-medium text-muted-foreground">ردود اليوم</CardTitle>
              <MessageSquare className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="text-2xl font-bold">{summary.repliesToday}</div>
              <p className="text-xs text-muted-foreground mt-1">الإجمالي: {summary.totalRepliesTotal}</p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-medium text-muted-foreground">مواضيع محظورة</CardTitle>
              <ShieldAlert className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="text-2xl font-bold">{summary.blacklistedHandledToday}</div>
              <p className="text-xs text-muted-foreground mt-1">اليوم</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { href: "/contacts", icon: Users, label: "إضافة جهة اتصال", sub: "خصّص كيف يتحدث معهم المساعد", color: "text-blue-500", bg: "bg-blue-500/10" },
          { href: "/profile", icon: Bot, label: "إعداد الشخصية", sub: "حدد لهجتك وأسلوب ردودك", color: "text-primary", bg: "bg-primary/10" },
          { href: "/daily-update", icon: Activity, label: "حالتي اليوم", sub: "أخبر المساعد بما يحدث معك", color: "text-emerald-500", bg: "bg-emerald-500/10" },
        ].map(({ href, icon: Icon, label, sub, color, bg }) => (
          <Link key={href} href={href}>
            <Card className="hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon size={18} className={color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground truncate">{sub}</p>
                </div>
                <ArrowLeft size={16} className="text-muted-foreground group-hover:text-primary group-hover:-translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent logs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-5 w-5 text-primary" />
            أحدث النشاطات
          </CardTitle>
          <Link href="/logs">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              عرض الكل <ArrowLeft size={13} />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoadingLogs ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : recentLogs && recentLogs.length > 0 ? (
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex gap-4 p-4 border border-border rounded-xl bg-card/50 hover:bg-card transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <MessageSquare size={14} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{log.contactName}</span>
                      {log.wasBlacklisted && (
                        <Badge variant="destructive" className="text-[10px]">محتوى محظور</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">↩ {log.botReply}</p>
                  </div>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0 self-start">
                    {format(new Date(log.createdAt), 'p', { locale: ar })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed rounded-xl text-muted-foreground">
              <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-25" />
              <p className="font-medium text-sm">لا توجد نشاطات بعد</p>
              <p className="text-xs mt-1">ستظهر هنا ردود المساعد عند تفعيل الربط</p>
            </div>
          )}
        </CardContent>
      </Card>

      <TelegramWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        currentToken={profile?.telegramBotToken ?? ""}
      />
    </div>
  );
}
