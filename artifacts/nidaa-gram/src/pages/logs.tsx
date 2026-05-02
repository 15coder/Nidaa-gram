import { useState } from "react";
import { useListBotLogs, useListContacts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, ShieldAlert, Bot } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function Logs() {
  const [selectedContact, setSelectedContact] = useState<string>("all");

  const { data: contacts } = useListContacts();
  const { data: logs, isLoading } = useListBotLogs({
    contactId: selectedContact !== "all" ? Number(selectedContact) : undefined,
    limit: 100,
    offset: 0,
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">سجل الردود</h1>
          <p className="text-muted-foreground mt-1">كل ما قاله المساعد بدلاً عنك</p>
        </div>
        <Select value={selectedContact} onValueChange={setSelectedContact}>
          <SelectTrigger className="w-48" data-testid="select-contact-filter">
            <SelectValue placeholder="تصفية بجهة الاتصال" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع جهات الاتصال</SelectItem>
            {contacts?.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>{c.contactName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            سجل المحادثات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : logs && logs.length > 0 ? (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  data-testid={`log-entry-${log.id}`}
                  className="p-4 border border-border rounded-lg bg-card/50 hover:bg-card transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{log.contactName}</span>
                        {log.wasBlacklisted && (
                          <Badge variant="destructive" className="text-[10px] gap-1">
                            <ShieldAlert className="h-3 w-3" />
                            موضوع محظور
                          </Badge>
                        )}
                        {!log.wasAutoSent && (
                          <Badge variant="secondary" className="text-[10px]">رد يدوي</Badge>
                        )}
                        {log.mediaType && log.mediaType !== "text" && (
                          <Badge variant="outline" className="text-[10px]">{log.mediaType}</Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="bg-muted/50 rounded p-2">
                          <p className="text-[10px] text-muted-foreground mb-1 font-medium">الرسالة الواردة</p>
                          <p className="text-xs line-clamp-2">{log.incomingMessage}</p>
                        </div>
                        <div className="bg-primary/5 rounded p-2 border border-primary/10">
                          <p className="text-[10px] text-primary mb-1 font-medium flex items-center gap-1">
                            <Bot className="h-3 w-3" /> رد المساعد
                          </p>
                          <p className="text-xs line-clamp-2">{log.botReply}</p>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                      {format(new Date(log.createdAt), 'PPp', { locale: ar })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">لا يوجد سجلات حتى الآن</p>
              <p className="text-sm mt-1">ستظهر هنا ردود المساعد عند بدء العمل</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
