import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetDailyUpdate, useSetDailyUpdate, getGetDailyUpdateQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const schema = z.object({
  updateText: z.string().min(3, { message: "الحالة يجب أن تكون 3 أحرف على الأقل" }).max(500),
});

export default function DailyUpdate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: update, isLoading } = useGetDailyUpdate();
  const setUpdate = useSetDailyUpdate();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { updateText: "" },
  });

  useEffect(() => {
    if (update?.updateText) {
      form.setValue("updateText", update.updateText);
    }
  }, [update, form]);

  const onSubmit = (values: z.infer<typeof schema>) => {
    setUpdate.mutate(
      { data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetDailyUpdateQueryKey() });
          toast({ title: "تم تحديث حالتك اليومية" });
        },
        onError: () => {
          toast({ title: "خطأ في الحفظ", variant: "destructive" });
        },
      }
    );
  };

  const today = format(new Date(), 'EEEE، d MMMM yyyy', { locale: ar });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">التحديث اليومي</h1>
        <p className="text-muted-foreground mt-1">أخبر مساعدك بحالتك اليوم ليدمجها في ردوده</p>
      </div>

      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            <CardTitle>حالة اليوم</CardTitle>
          </div>
          <CardDescription>{today}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="updateText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ماذا يحدث معك اليوم؟</FormLabel>
                      <FormControl>
                        <Textarea
                          data-testid="input-daily-update"
                          placeholder="مثال: في الشغل اليوم من الصبح، مرهق شوي، عندي اجتماع الساعة 3..."
                          className="resize-none min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        سيستخدم المساعد هذه المعلومة عند الرد إذا كانت مناسبة للسياق
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  disabled={setUpdate.isPending}
                  data-testid="button-save-update"
                  className="gap-2"
                >
                  {setUpdate.isPending ? "جاري الحفظ..." : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      حفظ التحديث
                    </>
                  )}
                </Button>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>

      {update && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4">
            <p className="text-xs text-primary font-medium mb-1">آخر تحديث محفوظ</p>
            <p className="text-sm">{update.updateText}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
