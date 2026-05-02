import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useGetUserProfile, useUpdateUserProfile, getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const profileSchema = z.object({
  userName: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  dialect: z.string().min(1, "اختر اللهجة"),
  emojiPattern: z.string().min(1, "اختر نمط الرموز"),
  personalityTone: z.string().min(1, "اختر نبرة الشخصية"),
  writingStyleDescription: z.string().optional(),
  telegramBotToken: z.string().optional(),
  telegramUserSessionString: z.string().optional(),
});

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [blacklistedTopics, setBlacklistedTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState("");

  const { data: profile, isLoading } = useGetUserProfile();
  const updateProfileMutation = useUpdateUserProfile();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      userName: "",
      dialect: "",
      emojiPattern: "",
      personalityTone: "",
      writingStyleDescription: "",
      telegramBotToken: "",
      telegramUserSessionString: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        userName: profile.userName || "",
        dialect: profile.dialect || "",
        emojiPattern: profile.emojiPattern || "",
        personalityTone: profile.personalityTone || "",
        writingStyleDescription: profile.writingStyleDescription || "",
        telegramBotToken: profile.telegramBotToken || "",
        telegramUserSessionString: profile.telegramUserSessionString || "",
      });
      setBlacklistedTopics(profile.blacklistedTopics || []);
    }
  }, [profile, form]);

  const handleAddTopic = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newTopic.trim()) {
      e.preventDefault();
      if (!blacklistedTopics.includes(newTopic.trim())) {
        setBlacklistedTopics([...blacklistedTopics, newTopic.trim()]);
      }
      setNewTopic("");
    }
  };

  const handleRemoveTopic = (topic: string) => {
    setBlacklistedTopics(blacklistedTopics.filter(t => t !== topic));
  };

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateProfileMutation.mutate(
      { 
        data: {
          ...values,
          blacklistedTopics
        } 
      },
      {
        onSuccess: (updatedProfile) => {
          queryClient.setQueryData(getGetUserProfileQueryKey(), updatedProfile);
          toast({ title: "تم تحديث الملف الشخصي بنجاح" });
        },
        onError: () => {
          toast({ 
            title: "خطأ", 
            description: "حدث خطأ أثناء تحديث الملف الشخصي",
            variant: "destructive" 
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Card><CardContent className="p-6"><Skeleton className="h-[400px] w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">إعداد شخصية الذكاء الاصطناعي</h1>
        <p className="text-muted-foreground mt-1">تخصيص كيف يتحدث ويتصرف مساعدك الرقمي</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>السمات الأساسية</CardTitle>
                <CardDescription>البيانات الأساسية التي تحدد هوية مساعدك</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="userName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الذي يعرّف به المساعد نفسه</FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: أحمد" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dialect"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>اللهجة</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر اللهجة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="سورية">سورية</SelectItem>
                            <SelectItem value="شامية">شامية</SelectItem>
                            <SelectItem value="خليجية">خليجية</SelectItem>
                            <SelectItem value="مصرية">مصرية</SelectItem>
                            <SelectItem value="فصحى">فصحى</SelectItem>
                            <SelectItem value="عامية">عامية بيضاء</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="personalityTone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>نبرة الشخصية</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="اختر النبرة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="مرح">مرح</SelectItem>
                            <SelectItem value="جاد">جاد</SelectItem>
                            <SelectItem value="مختصر">مختصر</SelectItem>
                            <SelectItem value="مفصل">مفصل</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="emojiPattern"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نمط استخدام الرموز التعبيرية</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر النمط" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="مكثف">مكثف (كثير)</SelectItem>
                          <SelectItem value="معتدل">معتدل</SelectItem>
                          <SelectItem value="نادر">نادر جداً</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>التخصيص المتقدم</CardTitle>
                <CardDescription>تعليمات دقيقة ومواضيع محظورة</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="writingStyleDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>وصف أسلوب الكتابة</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="اشرح بدقة كيف تكتب عادة. هل تستخدم الفواصل؟ هل تنهي الجمل بنقطة؟ هل تستخدم كلمات إنجليزية مع العربية؟" 
                          className="resize-none h-24" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>المواضيع المحظورة (Blacklist)</FormLabel>
                  <FormDescription>اضغط Enter لإضافة موضوع. المساعد سيتجنب الحديث عن هذه المواضيع.</FormDescription>
                  <FormControl>
                    <Input 
                      placeholder="مثال: السياسة، الراتب، الخ..." 
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      onKeyDown={handleAddTopic}
                    />
                  </FormControl>
                  {blacklistedTopics.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {blacklistedTopics.map(topic => (
                        <Badge key={topic} variant="secondary" className="flex items-center gap-1 px-2 py-1">
                          {topic}
                          <X 
                            size={14} 
                            className="cursor-pointer hover:text-destructive transition-colors" 
                            onClick={() => handleRemoveTopic(topic)} 
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </FormItem>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle>إعدادات تليجرام</CardTitle>
                <CardDescription>بيانات الربط مع حساب تليجرام الخاص بك (حساسة)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="telegramBotToken"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>رمز البوت (Bot Token)</FormLabel>
                        <FormControl>
                          <Input placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz..." dir="ltr" className="text-left font-mono text-xs" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="telegramUserSessionString"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>جلسة المستخدم (Session String)</FormLabel>
                        <FormControl>
                          <Input placeholder="AQADG..." dir="ltr" className="text-left font-mono text-xs" type="password" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={updateProfileMutation.isPending} size="lg" className="w-full md:w-auto min-w-[200px]">
              {updateProfileMutation.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}