import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListContacts, 
  useCreateContact, 
  useUpdateContact, 
  getListContactsQueryKey,
  useDeleteContact
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, UserPlus, Trash2, Edit } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const contactSchema = z.object({
  contactName: z.string().min(2, "الاسم مطلوب"),
  telegramUsername: z.string().optional(),
  relationType: z.string().min(1, "حدد نوع العلاقة"),
});

export default function Contacts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data: contacts, isLoading } = useListContacts();
  const createMutation = useCreateContact();
  const updateMutation = useUpdateContact();
  const deleteMutation = useDeleteContact();

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      contactName: "",
      telegramUsername: "",
      relationType: "",
    },
  });

  const onSubmit = (values: z.infer<typeof contactSchema>) => {
    createMutation.mutate(
      { data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: "تم إضافة جهة الاتصال" });
          setIsAddOpen(false);
          form.reset();
        },
        onError: () => {
          toast({ title: "خطأ", description: "لم نتمكن من إضافة جهة الاتصال", variant: "destructive" });
        }
      }
    );
  };

  const toggleActive = (id: number, currentActive: boolean) => {
    updateMutation.mutate(
      { id, data: { isActive: !currentActive } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: currentActive ? "تم تعطيل جهة الاتصال" : "تم تنشيط جهة الاتصال" });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListContactsQueryKey() });
          toast({ title: "تم حذف جهة الاتصال" });
        }
      }
    );
  };

  const getRelationColor = (type: string) => {
    switch (type) {
      case 'صديق': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'عائلة': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'عمل': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'عاطفي': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">جهات الاتصال</h1>
          <p className="text-muted-foreground mt-1">إدارة الأشخاص الذين يتفاعل معهم المساعد</p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              إضافة جهة اتصال
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة جهة اتصال جديدة</DialogTitle>
              <DialogDescription>أدخل بيانات الشخص لتخصيص كيفية تعامل المساعد معه</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="contactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم</FormLabel>
                      <FormControl><Input placeholder="الاسم" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="telegramUsername"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>اسم المستخدم (تليجرام)</FormLabel>
                      <FormControl><Input placeholder="@username" dir="ltr" className="text-left" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="relationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>طبيعة العلاقة</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="اختر نوع العلاقة" /></SelectTrigger></FormControl>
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
                  )}
                />
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={createMutation.isPending} className="w-full sm:w-auto">
                    {createMutation.isPending ? "جاري الإضافة..." : "حفظ"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
        </div>
      ) : contacts && contacts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((contact) => (
            <Card key={contact.id} className="group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 w-full flex justify-between items-start z-10 pointer-events-none">
                <Badge variant="outline" className={`pointer-events-auto ${getRelationColor(contact.relationType)}`}>
                  {contact.relationType}
                </Badge>
                
                <div className="flex items-center gap-2 pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm rounded-lg p-1">
                  <Link href={`/contacts/${contact.id}`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>حذف جهة الاتصال؟</AlertDialogTitle>
                        <AlertDialogDescription>
                          هل أنت متأكد من حذف {contact.contactName}؟ لن يمكن التراجع عن هذا الإجراء.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDelete(contact.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          حذف
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              <CardContent className="p-6 pt-12 flex flex-col h-full justify-between">
                <div>
                  <h3 className="font-bold text-lg mb-1">{contact.contactName}</h3>
                  {contact.telegramUsername && (
                    <p className="text-sm text-muted-foreground" dir="ltr">
                      {contact.telegramUsername}
                    </p>
                  )}
                  {contact.customRules && (
                    <p className="text-xs text-muted-foreground mt-3 line-clamp-2 bg-muted/50 p-2 rounded-md">
                      {contact.customRules}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50">
                  <div className="text-sm font-medium">حالة المساعد</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {contact.isActive ? "فعال" : "معطل"}
                    </span>
                    <Switch 
                      checked={contact.isActive} 
                      onCheckedChange={() => toggleActive(contact.id, contact.isActive)}
                      disabled={updateMutation.isPending}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed rounded-xl bg-card/30">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
            <UserPlus size={32} />
          </div>
          <h2 className="text-xl font-bold mb-2">لا توجد جهات اتصال</h2>
          <p className="text-muted-foreground max-w-md mb-6">
            قم بإضافة جهات الاتصال الخاصة بك وتحديد كيفية تعامل المساعد معهم، أو اترك المساعد ليتعامل مع الجميع بالنمط الافتراضي.
          </p>
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="ml-2 h-4 w-4" />
            إضافة جهة الاتصال الأولى
          </Button>
        </div>
      )}
    </div>
  );
}