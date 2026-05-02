import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useGetContact, useUpdateContact, useDeleteContact,
  getGetContactQueryKey, getListContactsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Trash2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const schema = z.object({
  contactName: z.string().min(1, "الاسم مطلوب"),
  telegramUsername: z.string().optional(),
  relationType: z.string(),
  customRules: z.string().optional(),
  blacklistAction: z.string(),
  isActive: z.boolean(),
});

export default function ContactDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: contact, isLoading } = useGetContact(id, {
    query: { enabled: !!id, queryKey: getGetContactQueryKey(id) }
  });

  const updateContact = useUpdateContact();
  const deleteContact = useDeleteContact();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      contactName: "",
      telegramUsername: "",
      relationType: "غير معروف",
      customRules: "",
      blacklistAction: "excuse_and_continue",
      isActive: true,
    },
  });

  useEffect(() => {
    if (contact) {
      form.reset({
        contactName: contact.contactName,
        telegramUsername: contact.telegramUsername ?? "",
        relationType: contact.relationType,
        customRules: contact.customRules ?? "",
        blacklistAction: contact.blacklistAction,
        isActive: contact.isActive,
      });
    }
  }, [contact, form]);

  const onSubmit = (values: z.infer<typeof schema>) => {
    updateContact.mutate(
      { id, data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetContactQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: "تم تحديث جهة الاتصال" });
        },
        onError: () => toast({ title: "خطأ في الحفظ", variant: "destructive" }),
      }
    );
  };

  const onDelete = () => {
    if (!confirm("هل أنت متأكد من حذف جهة الاتصال هذه؟")) return;
    deleteContact.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: "تم حذف جهة الاتصال" });
          setLocation("/contacts");
        },
        onError: () => toast({ title: "خطأ في الحذف", variant: "destructive" }),
      }
    );
  };

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-12 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/contacts">
          <Button variant="ghost" size="icon" data-testid="button-back-contacts">
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{contact?.contactName}</h1>
          <p className="text-muted-foreground text-sm">تعديل بيانات جهة الاتصال</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>بيانات جهة الاتصال</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField control={form.control} name="contactName" render={({ field }) => (
                <FormItem>
                  <FormLabel>الاسم</FormLabel>
                  <FormControl><Input data-testid="input-contact-name" placeholder="اسم جهة الاتصال" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="telegramUsername" render={({ field }) => (
                <FormItem>
                  <FormLabel>معرّف تليجرام</FormLabel>
                  <FormControl><Input data-testid="input-telegram-username" dir="ltr" placeholder="@username" className="text-left" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="relationType" render={({ field }) => (
                <FormItem>
                  <FormLabel>نوع العلاقة</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-relation-type">
                        <SelectValue placeholder="اختر نوع العلاقة" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="صديق">صديق</SelectItem>
                      <SelectItem value="عائلة">عائلة</SelectItem>
                      <SelectItem value="عمل">عمل</SelectItem>
                      <SelectItem value="عاطفي">عاطفي</SelectItem>
                      <SelectItem value="غير معروف">غير معروف</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="customRules" render={({ field }) => (
                <FormItem>
                  <FormLabel>قواعد خاصة</FormLabel>
                  <FormControl>
                    <Textarea
                      data-testid="input-custom-rules"
                      placeholder="تعليمات خاصة للمساعد عند التحدث مع هذا الشخص..."
                      className="resize-none min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>مثال: لا تذكر موضوع العمل، كن ودياً ومرحاً</FormDescription>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="blacklistAction" render={({ field }) => (
                <FormItem>
                  <FormLabel>عند المواضيع المحظورة</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-blacklist-action">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="excuse_and_continue">رد بعذر ذكي وتابع</SelectItem>
                      <SelectItem value="notify_user">أرسل إشعاراً لي فقط</SelectItem>
                      <SelectItem value="both">كلاهما</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="isActive" render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <FormLabel className="text-base">جهة اتصال نشطة</FormLabel>
                    <FormDescription>يرد المساعد على رسائل هذا الشخص</FormDescription>
                  </div>
                  <FormControl>
                    <Switch data-testid="toggle-contact-active" checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={updateContact.isPending} data-testid="button-save-contact" className="flex-1 gap-2">
                  <Save className="h-4 w-4" />
                  {updateContact.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={onDelete}
                  disabled={deleteContact.isPending}
                  data-testid="button-delete-contact"
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  حذف
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
