import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUpdateUserProfile, getGetUserProfileQueryKey } from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Bot,
  ExternalLink,
  Copy,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Key,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TelegramWizardProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  currentToken?: string;
}

const STEPS = [
  {
    id: 1,
    title: "افتح BotFather",
    icon: Bot,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    id: 2,
    title: "أنشئ البوت",
    icon: Zap,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    id: 3,
    title: "الصق التوكن",
    icon: Key,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
];

export function TelegramWizard({ open, onOpenChange, currentToken }: TelegramWizardProps) {
  const [step, setStep] = useState(1);
  const [token, setToken] = useState(currentToken || "");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateProfile = useUpdateUserProfile();

  const copyCommand = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!token.trim()) {
      toast({ title: "الرجاء إدخال التوكن أولاً", variant: "destructive" });
      return;
    }
    updateProfile.mutate(
      { data: { telegramBotToken: token.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
          toast({ title: "تم ربط البوت بنجاح!", description: "مساعدك الآن متصل بتليجرام" });
          onOpenChange(false);
          setStep(1);
        },
        onError: () => {
          toast({ title: "خطأ في الحفظ", variant: "destructive" });
        },
      }
    );
  };

  const reset = () => {
    setStep(1);
    setToken(currentToken || "");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset(); }}>
      <DialogContent className="max-w-lg p-0 overflow-hidden gap-0">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Bot size={20} />
              </div>
              <DialogTitle className="text-white text-xl">ربط تليجرام</DialogTitle>
            </div>
            <DialogDescription className="text-blue-100 text-sm">
              اتبع الخطوات التالية لربط مساعدك بحسابك على تليجرام
            </DialogDescription>
          </DialogHeader>

          {/* Step indicators */}
          <div className="flex items-center gap-2 mt-5">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <button
                  onClick={() => step > s.id && setStep(s.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all",
                    step === s.id
                      ? "bg-white text-blue-700"
                      : step > s.id
                      ? "bg-white/30 text-white cursor-pointer"
                      : "bg-white/10 text-blue-200 cursor-default"
                  )}
                >
                  {step > s.id ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-current/20 flex items-center justify-center text-[10px]">
                      {s.id}
                    </span>
                  )}
                  {s.title}
                </button>
                {i < STEPS.length - 1 && (
                  <ChevronLeft size={14} className="text-blue-300" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-blue-500 font-bold text-sm">1</span>
                </div>
                <div>
                  <p className="font-semibold text-sm">افتح تليجرام وابحث عن BotFather</p>
                  <p className="text-muted-foreground text-xs mt-1">
                    هو الروبوت الرسمي من تليجرام لإنشاء وإدارة البوتات
                  </p>
                </div>
              </div>

              <a
                href="https://t.me/BotFather"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-500/10 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                    B
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-blue-700 dark:text-blue-400">@BotFather</p>
                    <p className="text-xs text-muted-foreground">t.me/BotFather</p>
                  </div>
                </div>
                <ExternalLink size={16} className="text-blue-500 group-hover:translate-x-0.5 transition-transform" />
              </a>

              <div className="p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">ملاحظة: </span>
                تأكد أنك تفتح الحساب الموثق (لديه علامة ✓ زرقاء)
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-3">
                {[
                  { cmd: "/start", desc: "ابدأ المحادثة مع BotFather" },
                  { cmd: "/newbot", desc: "أنشئ بوتاً جديداً" },
                ].map(({ cmd, desc }) => (
                  <div key={cmd} className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                      <Zap size={14} className="text-amber-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground mb-1">{desc}</p>
                      <button
                        onClick={() => copyCommand(cmd)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md font-mono text-sm hover:bg-accent transition-colors w-full text-right"
                      >
                        <span className="flex-1">{cmd}</span>
                        {copied ? (
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                        ) : (
                          <Copy size={14} className="text-muted-foreground shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">BotFather سيطلب منك:</p>
                <ol className="space-y-1.5 text-sm">
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] w-5 h-5 p-0 flex items-center justify-center shrink-0">١</Badge>
                    اسم عرض البوت (مثال: مساعدي الذكي)
                  </li>
                  <li className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] w-5 h-5 p-0 flex items-center justify-center shrink-0">٢</Badge>
                    اسم مستخدم ينتهي بـ <code className="font-mono bg-muted px-1 rounded text-xs">bot</code> (مثال: my_assistant_bot)
                  </li>
                </ol>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                  ✅ سيرسل لك BotFather رسالة تحتوي على التوكن
                </p>
                <p className="text-xs text-muted-foreground">
                  يبدو هكذا: <code className="font-mono bg-muted px-1 rounded">123456789:ABCdefGHI...</code>
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bot-token" className="text-sm font-semibold">
                  الصق التوكن هنا
                </Label>
                <Input
                  id="bot-token"
                  dir="ltr"
                  className="font-mono text-sm text-left"
                  placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz..."
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  يُحفظ بشكل آمن في قاعدة بيانات خاصة بك
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 pb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => step > 1 ? setStep(s => s - 1) : onOpenChange(false)}
          >
            {step > 1 ? (
              <><ChevronRight size={16} className="ml-1" />السابق</>
            ) : (
              "إغلاق"
            )}
          </Button>

          {step < 3 ? (
            <Button size="sm" onClick={() => setStep(s => s + 1)}>
              التالي
              <ChevronLeft size={16} className="mr-1" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={updateProfile.isPending || !token.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
            >
              {updateProfile.isPending ? "جاري الحفظ..." : (
                <><CheckCircle2 size={16} />تأكيد الربط</>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
