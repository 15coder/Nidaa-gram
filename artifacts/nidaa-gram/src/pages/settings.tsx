import { useEffect } from "react";
import { useGetBotConfig, useUpdateBotConfig, getGetBotConfigQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings as SettingsIcon, Bell, BotMessageSquare, History, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: config, isLoading } = useGetBotConfig();
  const updateConfig = useUpdateBotConfig();

  const handleToggle = (key: string, value: boolean) => {
    updateConfig.mutate(
      { data: { [key]: value } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBotConfigQueryKey() });
          toast({ title: "تم حفظ الإعدادات" });
        },
        onError: () => {
          toast({ title: "خطأ في الحفظ", variant: "destructive" });
        },
      }
    );
  };

  const handleSlider = (value: number[]) => {
    updateConfig.mutate(
      { data: { maxHistoryMessages: value[0] } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetBotConfigQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-2xl">
        <Skeleton className="h-12 w-48" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">الإعدادات</h1>
        <p className="text-muted-foreground mt-1">تحكم في سلوك المساعد الذكي</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BotMessageSquare className="h-5 w-5 text-primary" />
            <CardTitle>الرد التلقائي</CardTitle>
          </div>
          <CardDescription>تحكم في آلية الرد على الرسائل</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium" htmlFor="auto-reply">تفعيل الرد التلقائي</Label>
              <p className="text-sm text-muted-foreground">يرد المساعد تلقائياً على الرسائل الواردة</p>
            </div>
            <Switch
              id="auto-reply"
              data-testid="toggle-auto-reply"
              checked={config?.autoReplyEnabled ?? true}
              onCheckedChange={(v) => handleToggle("autoReplyEnabled", v)}
              disabled={updateConfig.isPending}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <CardTitle>الإشعارات</CardTitle>
          </div>
          <CardDescription>متى تريد أن يُخطرك المساعد؟</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium" htmlFor="notify-important">إشعار الرسائل المهمة</Label>
              <p className="text-sm text-muted-foreground">يُرسل لك إشعاراً عند الرسائل الحرجة</p>
            </div>
            <Switch
              id="notify-important"
              data-testid="toggle-notify-important"
              checked={config?.notifyOnImportant ?? true}
              onCheckedChange={(v) => handleToggle("notifyOnImportant", v)}
              disabled={updateConfig.isPending}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium" htmlFor="notify-blacklisted">إشعار المواضيع المحظورة</Label>
              <p className="text-sm text-muted-foreground">يُرسل لك إشعاراً عند اكتشاف موضوع محظور</p>
            </div>
            <Switch
              id="notify-blacklisted"
              data-testid="toggle-notify-blacklisted"
              checked={config?.notifyOnBlacklisted ?? true}
              onCheckedChange={(v) => handleToggle("notifyOnBlacklisted", v)}
              disabled={updateConfig.isPending}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <CardTitle>الذاكرة السياقية</CardTitle>
          </div>
          <CardDescription>كم رسالة يتذكرها المساعد من كل محادثة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">عدد الرسائل المحفوظة</Label>
              <span className="text-2xl font-bold text-primary">{config?.maxHistoryMessages ?? 50}</span>
            </div>
            <Slider
              data-testid="slider-history"
              min={10}
              max={100}
              step={10}
              defaultValue={[config?.maxHistoryMessages ?? 50]}
              onValueCommit={handleSlider}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>10 رسائل (أسرع)</span>
              <span>100 رسالة (أدق)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
