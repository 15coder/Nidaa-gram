import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetDashboardSummary, 
  getGetDashboardSummaryQueryKey,
  useEmergencyStop,
  useEmergencyResume,
  useGetRecentLogs,
  getGetRecentLogsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Play, Activity, Users, MessageSquare, ShieldAlert, Bot } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function Dashboard() {
  const queryClient = useQueryClient();
  
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: recentLogs, isLoading: isLoadingLogs } = useGetRecentLogs({ query: { limit: 5 } });
  
  const stopMutation = useEmergencyStop();
  const resumeMutation = useEmergencyResume();

  const handleStop = () => {
    stopMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const handleResume = () => {
    resumeMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">لوحة القيادة</h1>
          <p className="text-muted-foreground mt-1">نظرة عامة على حالة المساعد الذكي</p>
        </div>
        
        {isLoadingSummary ? (
          <Skeleton className="h-10 w-32" />
        ) : summary?.isEmergencyStopped ? (
          <Button onClick={handleResume} disabled={resumeMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Play className="ml-2 h-4 w-4" />
            استئناف الرد
          </Button>
        ) : (
          <Button onClick={handleStop} disabled={stopMutation.isPending} variant="destructive">
            <AlertTriangle className="ml-2 h-4 w-4" />
            إيقاف طوارئ
          </Button>
        )}
      </div>

      {isLoadingSummary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">حالة المساعد</CardTitle>
              <Bot className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.isEmergencyStopped ? "متوقف" : (summary.isActive ? "نشط" : "غير نشط")}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {summary.isEmergencyStopped ? "تم الإيقاف يدوياً" : (summary.isActive ? "يعمل ويتلقى الرسائل" : "تأكد من الإعدادات")}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">جهات الاتصال</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalContacts}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {summary.activeContactsCount} جهات اتصال نشطة
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ردود اليوم</CardTitle>
              <MessageSquare className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.repliesToday}</div>
              <p className="text-xs text-muted-foreground mt-1">
                من إجمالي {summary.totalRepliesTotal} ردود
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مواضيع محظورة اليوم</CardTitle>
              <ShieldAlert className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.blacklistedHandledToday}</div>
              <p className="text-xs text-muted-foreground mt-1">
                تدخلات منعت إرسال محتوى حساس
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              أحدث النشاطات
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingLogs ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : recentLogs && recentLogs.length > 0 ? (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-border rounded-lg bg-card/50">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{log.contactName}</span>
                        {log.wasBlacklisted && (
                          <span className="text-[10px] px-2 py-0.5 bg-destructive/10 text-destructive rounded-full font-medium">
                            محتوى محظور
                          </span>
                        )}
                        {!log.wasAutoSent && (
                          <span className="text-[10px] px-2 py-0.5 bg-muted text-muted-foreground rounded-full font-medium">
                            رد يدوي
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        رسالة: {log.incomingMessage}
                      </p>
                      <p className="text-sm line-clamp-1">
                        الرد: {log.botReply}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap mt-2 md:mt-0 text-left">
                      {format(new Date(log.createdAt), 'PP p', { locale: ar })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground border border-dashed rounded-lg bg-card/30">
                لا يوجد نشاطات مسجلة حتى الآن
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}