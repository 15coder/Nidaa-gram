import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Phone,
  Send,
  Download,
  CheckCircle2,
  Clock,
  Wrench,
  Bot,
  Users,
  MessageSquare,
  ShieldAlert,
  CalendarClock,
  Settings,
  ExternalLink,
} from "lucide-react";

const FEATURES_WORKING = [
  { icon: Bot, label: "لوحة القيادة والإحصائيات", desc: "بيانات حية من قاعدة البيانات" },
  { icon: Users, label: "إدارة جهات الاتصال", desc: "إضافة، تعديل، حذف، تفعيل/تعطيل" },
  { icon: Bot, label: "الملف الشخصي والشخصية الرقمية", desc: "لهجة، نبرة، مواضيع محظورة" },
  { icon: Settings, label: "إعدادات المساعد", desc: "رد تلقائي، إشعارات، الذاكرة السياقية" },
  { icon: MessageSquare, label: "سجل الردود", desc: "عرض وتصفية كل ردود البوت" },
  { icon: CalendarClock, label: "التحديث اليومي", desc: "إبلاغ المساعد بحالتك كل يوم" },
  { icon: ShieldAlert, label: "إيقاف/استئناف الطوارئ", desc: "إيقاف البوت فوراً بضغطة واحدة" },
  { icon: Send, label: "معالج ربط تليجرام", desc: "دليل خطوة بخطوة لإنشاء البوت وحفظ التوكن" },
];

const FEATURES_PLANNED = [
  { label: "الرد الفعلي من تليجرام", desc: "يتطلب تكامل مكتبة gramjs أو Telethon" },
  { label: "توليد الردود بالذكاء الاصطناعي", desc: "يتطلب مفتاح OpenAI API أو نموذج محلي" },
  { label: "إشعارات Telegram للمستخدم", desc: "تنبيه عند الرسائل الحرجة" },
];

export default function Developer() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">عن المطور</h1>
        <p className="text-muted-foreground mt-1">معلومات التواصل والدعم الفني</p>
      </div>

      {/* Developer card */}
      <Card className="overflow-hidden border-primary/20">
        <div className="bg-gradient-to-br from-primary/90 to-primary p-6 text-primary-foreground">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold shadow-inner">
              ن
            </div>
            <div>
              <h2 className="text-2xl font-bold">نداء الرحمن عبّود</h2>
              <p className="text-primary-foreground/70 text-sm mt-0.5">مطور التطبيق — نداء-غرام</p>
            </div>
          </div>
        </div>

        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="tel:+963980362204"
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-accent transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                <Phone size={16} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">الهاتف</p>
                <p className="font-mono text-sm font-semibold" dir="ltr">+963980362204</p>
              </div>
            </a>

            <a
              href="https://t.me/qqq_support"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-accent transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                <Send size={16} className="text-blue-500" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">تليجرام (الدعم)</p>
                <p className="font-mono text-sm font-semibold" dir="ltr">@qqq_support</p>
              </div>
            </a>

            <a
              href="https://t.me/15coder"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-accent transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                <Download size={16} className="text-violet-500" />
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground">التثبيت والمشاريع</p>
                <p className="font-mono text-sm font-semibold" dir="ltr">@15coder</p>
              </div>
            </a>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button asChild variant="outline" size="sm" className="gap-2">
              <a href="https://t.me/qqq_support" target="_blank" rel="noopener noreferrer">
                <Send size={14} />
                تواصل للدعم الفني
                <ExternalLink size={12} className="text-muted-foreground" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <a href="https://t.me/15coder" target="_blank" rel="noopener noreferrer">
                <Download size={14} />
                طلب تثبيت مخصص
                <ExternalLink size={12} className="text-muted-foreground" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Feature status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Working */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-500" />
            <h3 className="font-bold">الميزات التي تعمل الآن</h3>
            <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/30 text-[10px]">
              {FEATURES_WORKING.length} ميزة
            </Badge>
          </div>
          <div className="space-y-2">
            {FEATURES_WORKING.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-start gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15"
              >
                <Icon size={15} className="text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium leading-tight">{label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Planned */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Wrench size={18} className="text-amber-500" />
            <h3 className="font-bold">قيد التطوير</h3>
            <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/30 text-[10px]">
              {FEATURES_PLANNED.length} ميزات
            </Badge>
          </div>
          <div className="space-y-2">
            {FEATURES_PLANNED.map(({ label, desc }) => (
              <div
                key={label}
                className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/15"
              >
                <Clock size={15} className="text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium leading-tight">{label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 mt-4">
            <p className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-1">
              تريد تفعيل هذه الميزات؟
            </p>
            <p className="text-xs text-muted-foreground">
              تواصل مع المطور عبر تليجرام للحصول على نسخة متكاملة مع الذكاء الاصطناعي والربط الكامل مع تليجرام.
            </p>
            <Button asChild size="sm" className="mt-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <a href="https://t.me/qqq_support" target="_blank" rel="noopener noreferrer">
                <Send size={13} />
                تواصل الآن
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Self-hosting info */}
      <Card>
        <CardContent className="p-5">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Download size={16} className="text-primary" />
            الاستضافة الذاتية
          </h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>يمكن نشر التطبيق على أي خادم Linux باستخدام Docker:</p>
            <div className="bg-muted rounded-lg p-3 font-mono text-xs space-y-1" dir="ltr">
              <p className="text-foreground"># 1. Clone & setup</p>
              <p>cp .env.example .env  <span className="text-muted-foreground"># edit your values</span></p>
              <p className="text-foreground mt-2"># 2. Build & run</p>
              <p>docker compose up -d --build</p>
              <p className="text-foreground mt-2"># App runs on port 8080</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
